import { isRecord, parseSpotifyTrack, type MusicTrack } from "./music";

interface SpotifyCredentials {
  clientId?: string;
  clientSecret?: string;
  refreshToken?: string;
}

interface SpotifyPlayback extends MusicTrack {
  isPlaying: boolean;
  is_playing: boolean;
  fallbackReason?: "not-configured" | "unavailable" | "no-playback";
}

const TOKEN_ENDPOINT = "https://accounts.spotify.com/api/token";
const NOW_PLAYING_ENDPOINT = "https://api.spotify.com/v1/me/player/currently-playing";
const RECENTLY_PLAYED_ENDPOINT = "https://api.spotify.com/v1/me/player/recently-played?limit=1";
const CACHE_MS = 30_000;
const REQUEST_TIMEOUT_MS = 6000;

const SHOWCASE_TRACKS = [
  { title: "Orang-Orang di Kerumunan", artist: "FSTVLST", album: "Hits Kitsch", image: "photo-1511671782779-c97d3d27a1d4" },
  { title: "Konservatif", artist: "The Adams", album: "The Adams", image: "photo-1493225457124-a3eb161ffa5f" },
  { title: "Malar", artist: "The Milo", album: "Photograph", image: "photo-1470225620780-dba8ba36b745" },
  { title: "Evaluasi", artist: "Hindia", album: "Menari Dengan Bayangan", image: "photo-1514525253161-7a46d19cd819" },
];

function showcase(now: number, reason: SpotifyPlayback["fallbackReason"]): SpotifyPlayback {
  const track = SHOWCASE_TRACKS[Math.floor(now / CACHE_MS) % SHOWCASE_TRACKS.length];
  return {
    title: track.title,
    artist: track.artist,
    album: track.album,
    albumImageUrl: `https://images.unsplash.com/${track.image}?auto=format&fit=crop&w=300&q=80`,
    songUrl: `https://open.spotify.com/search/${encodeURIComponent(`${track.title} ${track.artist}`)}`,
    isPlaying: false,
    is_playing: false,
    mode: "showcase",
    fallbackReason: reason,
  };
}

// Cache and coalesce per process. A multi-instance deployment still needs an edge rate limit.
export function createSpotifyService(credentials: SpotifyCredentials, dependencies: { fetch?: typeof fetch; now?: () => number } = {}) {
  const fetcher = dependencies.fetch ?? fetch;
  const now = dependencies.now ?? Date.now;
  let cached: { value: SpotifyPlayback; expiresAt: number } | undefined;
  let token: { value: string; expiresAt: number } | undefined;
  let pending: Promise<SpotifyPlayback> | undefined;
  let retryAfter = 0;

  async function request(url: string, signal: AbortSignal, init: RequestInit = {}) {
    const response = await fetcher(url, { ...init, signal, cache: "no-store", redirect: "error" });
    if (response.status === 429) {
      const header = response.headers.get("retry-after");
      const seconds = header && /^\d+$/u.test(header) ? Number(header) : NaN;
      const delay = Number.isFinite(seconds) ? seconds * 1000 : header ? Date.parse(header) - now() : CACHE_MS;
      retryAfter = now() + Math.max(CACHE_MS, Math.min(Number.isFinite(delay) ? delay : CACHE_MS, 300_000));
      throw new Error("Spotify rate limited");
    }
    if (response.status === 401) token = undefined;
    return response;
  }

  async function accessToken(signal: AbortSignal): Promise<string | null> {
    if (token && token.expiresAt > now()) return token.value;
    const { clientId, clientSecret, refreshToken } = credentials;
    if (!clientId || !clientSecret || !refreshToken) return null;
    const response = await request(TOKEN_ENDPOINT, signal, {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: refreshToken }),
    });
    if (!response.ok) return null;
    const data: unknown = await response.json();
    if (!isRecord(data) || typeof data.access_token !== "string" || !data.access_token || data.access_token.length > 8192) return null;
    const lifetime = typeof data.expires_in === "number" && Number.isFinite(data.expires_in) ? Math.max(0, data.expires_in * 1000 - 60_000) : 0;
    token = { value: data.access_token, expiresAt: now() + lifetime };
    return token.value;
  }

  async function load(): Promise<SpotifyPlayback> {
    if (!credentials.clientId || !credentials.clientSecret || !credentials.refreshToken) return showcase(now(), "not-configured");
    if (now() < retryAfter) return showcase(now(), "unavailable");
    const signal = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
    try {
      const access = await accessToken(signal);
      if (!access) return showcase(now(), "unavailable");
      const headers = { Authorization: `Bearer ${access}` };
      const currentResponse = await request(NOW_PLAYING_ENDPOINT, signal, { headers });
      if (currentResponse.ok && currentResponse.status !== 204 && currentResponse.headers.get("content-type")?.includes("application/json")) {
        const current: unknown = await currentResponse.json().catch(() => null);
        const track = isRecord(current) && current.is_playing === true ? parseSpotifyTrack(current.item) : null;
        if (track) return { ...track, mode: "currently-playing", isPlaying: true, is_playing: true };
      }
      if (currentResponse.status === 401) return showcase(now(), "unavailable");
      const recentResponse = await request(RECENTLY_PLAYED_ENDPOINT, signal, { headers });
      if (recentResponse.ok && recentResponse.headers.get("content-type")?.includes("application/json")) {
        const recent: unknown = await recentResponse.json();
        const first = isRecord(recent) && Array.isArray(recent.items) ? recent.items[0] : undefined;
        const track = isRecord(first) ? parseSpotifyTrack(first.track) : null;
        if (track) return { ...track, mode: "recently-played", isPlaying: false, is_playing: false };
      }
      return showcase(now(), currentResponse.ok && recentResponse.ok ? "no-playback" : "unavailable");
    } catch {
      // Expose only a fixed fallback code, never token responses or exception messages.
      return showcase(now(), "unavailable");
    }
  }

  return {
    async getPlayback(): Promise<SpotifyPlayback> {
      if (cached && cached.expiresAt > now()) return cached.value;
      if (!pending) {
        pending = load().then((value) => {
          cached = { value, expiresAt: now() + CACHE_MS };
          return value;
        }).finally(() => { pending = undefined; });
      }
      return pending;
    },
  };
}
