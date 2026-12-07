import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import ts from "typescript";

const root = new URL("../", import.meta.url);
async function sourceURL(path, aliases = {}) {
  let { outputText } = ts.transpileModule(await readFile(new URL(path, root), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  });
  for (const [name, value] of Object.entries(aliases)) outputText = outputText.replaceAll(JSON.stringify(name), JSON.stringify(value));
  return `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`;
}
const { createSpotifyService } = await import(await sourceURL("lib/spotify.ts", { "./music": await sourceURL("lib/music.ts") }));
const credentials = { clientId: "test-only-client", clientSecret: "test-only-secret", refreshToken: "test-only-refresh" };
const rawTrack = { name: "Song", artists: [{ name: "Artist" }], album: { name: "Album", images: [{ url: "https://i.scdn.co/image/test" }] }, external_urls: { spotify: "https://open.spotify.com/track/0123456789ABCDEFGHIJKL" } };
const json = (body, init) => Response.json(body, init);
const access = () => json({ access_token: "test-only-access", expires_in: 3600 });

function service(responses, start = 0) {
  const calls = [];
  let now = start;
  const spotify = createSpotifyService(credentials, {
    now: () => now,
    fetch: async (url, init) => {
      calls.push({ url, init });
      const next = responses.shift();
      assert.ok(next, `Unexpected Spotify request: ${url}`);
      if (next instanceof Error) throw next;
      return typeof next === "function" ? next(url, init) : next;
    },
  });
  return { spotify, calls, advance: (milliseconds) => { now += milliseconds; } };
}

test("Missing Spotify configuration returns an explicitly offline showcase without network calls or diagnostics", async () => {
  const spotify = createSpotifyService({}, { now: () => 0, fetch: () => { assert.fail("No credentials must mean no network"); } });
  const value = await spotify.getPlayback();
  assert.equal(value.mode, "showcase");
  assert.equal(value.fallbackReason, "not-configured");
  assert.equal(value.isPlaying, false);
  assert.equal(value.is_playing, false);
  assert.match(value.songUrl, /^https:\/\/open\.spotify\.com\/search\//u);
  assert.doesNotMatch(JSON.stringify(value), /debug|SPOTIFY_|\.env|access_token/u);
});

test("Current playback preserves track metadata while discarding private upstream fields", async () => {
  const { spotify, calls } = service([access(), json({ is_playing: true, item: rawTrack, private_account: "private" })]);
  const value = await spotify.getPlayback();
  assert.equal(value.isPlaying, true);
  assert.equal(value.is_playing, true);
  assert.equal(value.mode, "currently-playing");
  assert.equal(value.title, rawTrack.name);
  assert.equal(value.private_account, undefined);
  assert.equal(calls.length, 2);
  assert.equal(calls[0].init.method, "POST");
  assert.equal(calls[0].init.body.get("grant_type"), "refresh_token");
  for (const call of calls) {
    assert.equal(call.init.cache, "no-store");
    assert.equal(call.init.redirect, "error");
    assert.ok(call.init.signal instanceof AbortSignal);
    assert.equal(call.init.signal, calls[0].init.signal, "The whole sequence shares one timeout budget");
  }
});

for (const status of [204, 403, 500]) {
  test(`Current-playing status ${status} falls back to a real recent track without claiming live playback`, async () => {
    const { spotify } = service([access(), new Response(null, { status }), json({ items: [{ track: rawTrack }] })]);
    const value = await spotify.getPlayback();
    assert.equal(value.mode, "recently-played");
    assert.equal(value.isPlaying, false);
    assert.equal(value.is_playing, false);
    assert.equal(value.title, rawTrack.name);
  });
}

test("Token endpoint errors never leak bodies or credentials into public fallback data", async () => {
  const { spotify } = service([new Response("sensitive upstream diagnostic test-only-secret", { status: 400 })]);
  const value = await spotify.getPlayback();
  assert.equal(value.fallbackReason, "unavailable");
  assert.doesNotMatch(JSON.stringify(value), /sensitive|diagnostic|test-only|debug/u);
});

test("Malformed access-token responses become a bounded, typed fallback", async () => {
  for (const data of [null, {}, { access_token: {} }, { access_token: "" }]) {
    const { spotify, calls } = service([json(data)]);
    assert.equal((await spotify.getPlayback()).fallbackReason, "unavailable");
    assert.equal(calls.length, 1);
  }
});

test("Unsupported/malformed music responses never escape as unchecked objects", async () => {
  const { spotify } = service([access(), json({ is_playing: true, item: { name: {} } }), json({ items: null })]);
  const value = await spotify.getPlayback();
  assert.equal(value.mode, "showcase");
  assert.equal(value.fallbackReason, "no-playback");
});

test("Malformed currently-playing JSON still allows the recently-played fallback", async () => {
  const { spotify } = service([access(), new Response("not-json", { headers: { "Content-Type": "application/json" } }), json({ items: [{ track: rawTrack }] })]);
  assert.equal((await spotify.getPlayback()).mode, "recently-played");
});

test("Network errors do not disclose exception text", async () => {
  const { spotify } = service([new Error("test-only-refresh network failure")]);
  const value = await spotify.getPlayback();
  assert.equal(value.mode, "showcase");
  assert.doesNotMatch(JSON.stringify(value), /test-only|network failure/u);
});

test("A request that hangs is aborted within the six-second budget", { timeout: 9000 }, async () => {
  const { spotify } = service([(_url, { signal }) => new Promise((_resolve, reject) => {
    signal.addEventListener("abort", () => reject(signal.reason), { once: true });
  })]);
  const keepAlive = setTimeout(() => {}, 8000);
  try {
    const value = await spotify.getPlayback();
    assert.equal(value.fallbackReason, "unavailable");
  } finally { clearTimeout(keepAlive); }
});

test("Concurrent requests and a 30-second playback cache share one upstream operation", async () => {
  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  const { spotify, calls } = service([async () => { await gate; return access(); }, json({ is_playing: true, item: rawTrack })]);
  const requests = Array.from({ length: 25 }, () => spotify.getPlayback());
  release();
  const results = await Promise.all(requests);
  assert.ok(results.every((value) => value.mode === "currently-playing"));
  await spotify.getPlayback();
  assert.equal(calls.length, 2);
});

test("Expired playback cache reuses a valid token and refreshes an expired token", async () => {
  const current = () => json({ is_playing: true, item: rawTrack });
  const { spotify, calls, advance } = service([access(), current(), current(), access(), current()]);
  await spotify.getPlayback();
  advance(31_000);
  await spotify.getPlayback();
  assert.equal(calls.filter((call) => call.url.includes("/api/token")).length, 1);
  advance(3_600_000);
  await spotify.getPlayback();
  assert.equal(calls.filter((call) => call.url.includes("/api/token")).length, 2);
});

test("Spotify 429 Retry-After prevents more outbound calls during the backoff window", async () => {
  const { spotify, calls, advance } = service([access(), new Response(null, { status: 429, headers: { "Retry-After": "120" } }), json({ is_playing: true, item: rawTrack })]);
  assert.equal((await spotify.getPlayback()).mode, "showcase");
  advance(31_000);
  assert.equal((await spotify.getPlayback()).mode, "showcase");
  assert.equal(calls.length, 2);
  advance(100_000);
  assert.equal((await spotify.getPlayback()).mode, "currently-playing");
  assert.equal(calls.length, 3);
});

test("An unauthorized token is discarded rather than repeatedly reused", async () => {
  const { spotify, calls, advance } = service([access(), new Response(null, { status: 401 }), access(), json({ is_playing: true, item: rawTrack })]);
  assert.equal((await spotify.getPlayback()).fallbackReason, "unavailable");
  advance(31_000);
  assert.equal((await spotify.getPlayback()).mode, "currently-playing");
  assert.equal(calls.filter((call) => call.url.includes("/api/token")).length, 2);
});
