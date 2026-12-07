export interface MusicTrack {
  title: string;
  artist: string;
  album?: string;
  albumImageUrl?: string;
  songUrl?: string;
  mode?: "currently-playing" | "recently-played" | "showcase";
}

export const FALLBACK_ALBUM_IMAGE = "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=300&q=80";

const IMAGE_HOSTS = new Set(["i.scdn.co", "mosaic.scdn.co", "image-cdn-ak.spotifycdn.com", "images.unsplash.com"]);

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 && value.length <= 500 ? value.trim() : undefined;
}

function safeMusicUrl(value: unknown, image = false): string | undefined {
  if (typeof value !== "string" || value.length > 2048 || /[\u0000-\u0020\u007f]/u.test(value)) return undefined;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.port) return undefined;
    if (image ? IMAGE_HOSTS.has(url.hostname) : url.hostname === "open.spotify.com" && /^\/(?:track|album|artist|search)\//u.test(url.pathname)) {
      return url.href;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

// API responses and browser storage are both untrusted, even when TypeScript describes them.
export function parseMusicTrack(value: unknown): MusicTrack | null {
  if (!isRecord(value)) return null;
  const title = text(value.title);
  const artist = text(value.artist);
  if (!title || !artist) return null;
  return {
    title,
    artist,
    album: text(value.album),
    albumImageUrl: safeMusicUrl(value.albumImageUrl, true),
    songUrl: safeMusicUrl(value.songUrl),
    mode: value.mode === "currently-playing" || value.mode === "recently-played" || value.mode === "showcase" ? value.mode : undefined,
  };
}

export function parseLanyardTrack(value: unknown): MusicTrack | null {
  if (!isRecord(value) || value.success !== true || !isRecord(value.data) || !isRecord(value.data.spotify)) return null;
  const track = value.data.spotify;
  if (typeof track.track_id !== "string" || !/^[a-zA-Z0-9]{22}$/u.test(track.track_id)) return null;
  return parseMusicTrack({
    title: track.song,
    artist: track.artist,
    album: track.album,
    albumImageUrl: track.album_art_url,
    songUrl: `https://open.spotify.com/track/${track.track_id}`,
    mode: "currently-playing",
  });
}

export function parseSpotifyTrack(value: unknown): MusicTrack | null {
  if (!isRecord(value) || !Array.isArray(value.artists) || !isRecord(value.album)) return null;
  const image = Array.isArray(value.album.images) ? value.album.images.find((item) => isRecord(item) && safeMusicUrl(item.url, true)) : undefined;
  return parseMusicTrack({
    title: value.name,
    artist: value.artists.filter(isRecord).map((artist) => text(artist.name)).filter(Boolean).join(", "),
    album: value.album.name,
    albumImageUrl: isRecord(image) ? image.url : undefined,
    songUrl: isRecord(value.external_urls) ? value.external_urls.spotify : undefined,
  });
}
