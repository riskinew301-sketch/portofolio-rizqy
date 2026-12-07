import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import ts from "typescript";

const root = new URL("../", import.meta.url);
const { outputText } = ts.transpileModule(await readFile(new URL("lib/music.ts", root), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { parseMusicTrack, parseLanyardTrack, parseSpotifyTrack } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);
const track = { title: "A song", artist: "An artist", album: "An album", albumImageUrl: "https://i.scdn.co/image/album", songUrl: "https://open.spotify.com/track/0123456789ABCDEFGHIJKL" };

test("Music payloads require actual bounded strings, not an unchecked TypeScript cast", () => {
  for (const value of [null, [], "song", {}, { title: "", artist: "Artist" }, { title: {}, artist: "Artist" }, { title: "Song", artist: "x".repeat(501) }]) assert.equal(parseMusicTrack(value), null);
  assert.deepEqual(parseMusicTrack({ ...track, title: " A song ", mode: "currently-playing" }), { ...track, mode: "currently-playing" });
});

test("Music links reject executable schemes, deceptive hosts, credentials, and untrusted origins", () => {
  for (const songUrl of ["javascript:alert(1)", "data:text/html,hello", "//evil.example/track/1", "http://open.spotify.com/track/1", "https://open.spotify.com.evil.example/track/1", "https://open.spotify.com@evil.example/track/1", "https://user:password@open.spotify.com/track/1", "https://open.spotify.com:8443/track/1", "https://open.spotify.com/redirect?url=https://evil.example", "https://open.spotify.com/track/one\ntwo"]) {
    assert.equal(parseMusicTrack({ ...track, songUrl }).songUrl, undefined, songUrl);
  }
});

test("Album art accepts only the existing HTTPS Spotify/Unsplash image origins", () => {
  for (const albumImageUrl of ["javascript:alert(1)", "data:image/svg+xml,svg", "https://evil.example/pixel", "https://i.scdn.co.evil.example/image/1", "http://i.scdn.co/image/1"]) assert.equal(parseMusicTrack({ ...track, albumImageUrl }).albumImageUrl, undefined);
  assert.equal(parseMusicTrack({ ...track, albumImageUrl: "https://images.unsplash.com/photo-1?w=48" }).albumImageUrl, "https://images.unsplash.com/photo-1?w=48");
});

test("Untrusted metadata is not allowed to invent a playback mode or leak extra fields", () => {
  const parsed = parseMusicTrack({ ...track, mode: "live-admin", debug: "internal detail", access_token: "not-a-real-token" });
  assert.equal(parsed.mode, undefined);
  assert.equal(parsed.debug, undefined);
  assert.equal(parsed.access_token, undefined);
});

test("Lanyard validates nested data and track IDs before producing a Spotify link", () => {
  for (const value of [null, { success: true }, { success: true, data: null }, { success: true, data: { spotify: {} } }, { success: false, data: { spotify: {} } }]) assert.equal(parseLanyardTrack(value), null);
  const spotify = { track_id: "0123456789ABCDEFGHIJKL", song: track.title, artist: track.artist, album: track.album, album_art_url: track.albumImageUrl };
  assert.deepEqual(parseLanyardTrack({ success: true, data: { spotify } }), { ...track, mode: "currently-playing" });
  assert.equal(parseLanyardTrack({ success: true, data: { spotify: { ...spotify, track_id: "../redirect" } } }), null);
});

test("Spotify parsing tolerates missing art and unsupported episode/malformed responses", () => {
  assert.equal(parseSpotifyTrack({ name: "Episode", artists: null }), null);
  assert.equal(parseSpotifyTrack({ name: "Song", artists: [{}], album: {} }), null);
  const parsed = parseSpotifyTrack({ name: "Song", artists: [{ name: "One" }, null, { name: "Two" }], album: { name: "Album", images: [null, { url: "https://evil.example/pixel" }, { url: track.albumImageUrl }] }, external_urls: { spotify: track.songUrl } });
  assert.equal(parsed.artist, "One, Two");
  assert.equal(parsed.albumImageUrl, track.albumImageUrl);
});

test("Footer polling cancels on unmount, serializes requests, validates storage, and keeps a truthful fallback", async () => {
  const source = await readFile(new URL("components/layout/Footer.tsx", root), "utf8");
  assert.match(source, /controller\.abort\(\)/u);
  assert.match(source, /controller\.signal\.aborted/u);
  assert.match(source, /AbortSignal\.any/u);
  assert.match(source, /parseMusicTrack\(JSON\.parse\(value\)\)/u);
  assert.match(source, /setTimeout\(\(\) => \{ void refresh\(\); \}, 15_000\)/u);
  assert.doesNotMatch(source, /setInterval\(|console\.(?:log|debug)|<img\b/u);
  assert.match(source, /"MUSIC PICKS" : "LAST PLAYED"/u);
});
