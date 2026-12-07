"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { Radio } from "lucide-react";
import { siteContent } from "@/data/content";
import { SocialHighlightCards, type SocialHighlightLink } from "@/components/ui/microkit-social-highlight-cards";
import { FALLBACK_ALBUM_IMAGE, parseLanyardTrack, parseMusicTrack, type MusicTrack } from "@/lib/music";

const equalizerKeyframes = `
@keyframes eq-bar-1 {
  0%, 100% { height: 4px; }
  50% { height: 14px; }
}
@keyframes eq-bar-2 {
  0%, 100% { height: 12px; }
  30% { height: 4px; }
  70% { height: 16px; }
}
@keyframes eq-bar-3 {
  0%, 100% { height: 8px; }
  40% { height: 16px; }
  80% { height: 4px; }
}
@keyframes eq-bar-4 {
  0%, 100% { height: 14px; }
  25% { height: 6px; }
  75% { height: 10px; }
}
@keyframes terminal-blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  [data-music-animation] { animation: none !important; }
  span[data-music-animation] { height: 8px; }
}
`;

const DISCORD_ID = process.env.NEXT_PUBLIC_DISCORD_ID;
const LAST_TRACK_KEY = "portfolio_last_played_track";

const footerSocialLinks: SocialHighlightLink[] = [
  {
    label: `Email ${siteContent.profile.name}`,
    href: `mailto:${siteContent.profile.email}`,
    highlight: "#00ff00",
    icon: "email",
  },
  {
    label: `${siteContent.profile.name} di GitHub`,
    href: siteContent.profile.github,
    highlight: "#f4f4f5",
    icon: "github",
  },
  {
    label: `${siteContent.profile.name} di LinkedIn`,
    href: siteContent.profile.linkedin,
    highlight: "#0a66c2",
    icon: "linkedin",
  },
  {
    label: `${siteContent.profile.name} di Instagram`,
    href: siteContent.profile.instagram,
    highlight: "#e4405f",
    icon: "instagram",
  },
];

export const Footer: React.FC = () => {
  const [spotifyData, setSpotifyData] = useState<MusicTrack | null>(null);
  const [recentTrack, setRecentTrack] = useState<MusicTrack | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const controller = new AbortController();
    let timer = 0;
    const requestTrack = async (url: string, lanyard = false): Promise<MusicTrack | null> => {
      try {
        const response = await fetch(url, {
          cache: "no-store",
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(8000)]),
        });
        if (!response.ok) return null;
        const data: unknown = await response.json();
        return lanyard ? parseLanyardTrack(data) : parseMusicTrack(data);
      } catch {
        return null;
      }
    };
    const readCachedTrack = () => {
      try {
        const value = localStorage.getItem(LAST_TRACK_KEY);
        return value && value.length <= 10_000 ? parseMusicTrack(JSON.parse(value)) : null;
      } catch {
        // Storage may be unavailable in private mode; network playback still works.
        return null;
      }
    };
    const refresh = async () => {
      const live = DISCORD_ID && /^\d{17,20}$/u.test(DISCORD_ID)
        ? await requestTrack(`https://api.lanyard.rest/v1/users/${DISCORD_ID}`, true)
        : null;
      const stored = readCachedTrack();
      const cached: MusicTrack | null = stored && stored.mode !== "showcase" ? { ...stored, mode: "recently-played" } : null;
      const remote = live ? null : await requestTrack("/api/spotify");
      if (controller.signal.aborted) return;
      const recent = remote?.mode === "showcase" ? cached ?? remote : remote ?? cached;
      const lastPlayed = live ?? (recent?.mode !== "showcase" ? recent : null);
      if (lastPlayed) {
        try {
          localStorage.setItem(LAST_TRACK_KEY, JSON.stringify(lastPlayed));
        } catch {
          // This cache is optional; failure must not interrupt the player or polling.
        }
      }
      setSpotifyData(live ?? (remote?.mode === "currently-playing" ? remote : null));
      setRecentTrack(recent);
      setLoading(false);
      // Schedule only after completion so slow requests never overlap.
      timer = window.setTimeout(() => { void refresh(); }, 15_000);
    };
    timer = window.setTimeout(() => { void refresh(); }, 0);
    return () => { controller.abort(); window.clearTimeout(timer); };
  }, []);

  const isPlaying = spotifyData !== null;

  return (
    <footer className="w-full border-t-2 border-zinc-800 bg-zinc-950 text-zinc-400 py-10 sm:py-12 px-4 sm:px-6 bg-grainy">
      <style>{equalizerKeyframes}</style>

      <div className="max-w-6xl mx-auto space-y-10">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-10 border-b border-zinc-800">
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-neon font-bold">
              <span>{"// RIZQY NAUFAL PRADANA"}</span>
            </div>
            <p className="font-mono text-xs text-zinc-500 uppercase tracking-wider">
              SOFTWARE &amp; NETWORK ENGINEER // AI-ASSISTED ENGINEERING // GOOGLE STUDENT AMBASSADOR 2026
            </p>
          </div>

          <div data-music-source={isPlaying ? "live" : recentTrack?.mode ?? "offline"} className="w-full min-w-0 lg:w-[22rem] lg:shrink-0 max-w-md border border-zinc-800 bg-zinc-900/80 p-3 sm:p-4" style={{ borderRadius: 0 }}>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 pb-2 mb-3 font-mono text-[10px] uppercase tracking-widest">
              <div className="flex items-center gap-1.5 text-neon font-bold">
                <Radio data-music-animation className="w-3.5 h-3.5" style={isPlaying ? { animation: "terminal-blink 1.5s ease-in-out infinite" } : undefined} />
                <span>SPOTIFY AUDIO LOG</span>
              </div>
              <span
                className="text-zinc-500"
                style={isPlaying ? { color: "rgb(0 255 0)", textShadow: "0 0 6px rgba(0,255,0,0.4)" } : undefined}
              >
                {loading ? "SYNCING..." : isPlaying ? " - THE DEVELOPER IS PLAYING MUSIC" : "IDLE // OFFLINE"}
              </span>
            </div>

            {isPlaying && spotifyData ? (
              <div className="flex items-center gap-3">
                <div className="relative w-12 h-12 border border-zinc-700 shrink-0 overflow-hidden bg-zinc-950" style={{ borderRadius: 0 }}>
                  <Image
                    src={spotifyData.albumImageUrl ?? FALLBACK_ALBUM_IMAGE}
                    alt={spotifyData.album || "Album Art"}
                    width={48}
                    height={48}
                    unoptimized
                    style={{ color: "inherit" }}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{ border: "1px solid rgba(0,255,0,0.3)" }}
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <a
                    href={spotifyData.songUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block truncate font-mono text-xs text-zinc-100 hover:text-neon font-bold transition-colors"
                  >
                    {spotifyData.title}
                  </a>
                  <p className="truncate font-mono text-[11px] text-zinc-400 mt-0.5">
                    {spotifyData.artist}
                  </p>
                </div>

                <div
                  className="flex items-end gap-[3px] h-5 px-2 py-0.5 border border-zinc-800 bg-zinc-950"
                  title="Now Playing"
                  style={{ borderRadius: 0 }}
                >
                  <span
                    data-music-animation
                    className="block w-[3px] bg-neon"
                    style={{
                      animation: "eq-bar-1 0.6s ease-in-out infinite",
                      boxShadow: "0 0 4px rgba(0,255,0,0.5)",
                    }}
                  />
                  <span
                    data-music-animation
                    className="block w-[3px] bg-neon"
                    style={{
                      animation: "eq-bar-2 0.5s ease-in-out infinite",
                      boxShadow: "0 0 4px rgba(0,255,0,0.5)",
                    }}
                  />
                  <span
                    data-music-animation
                    className="block w-[3px] bg-neon"
                    style={{
                      animation: "eq-bar-3 0.7s ease-in-out infinite",
                      boxShadow: "0 0 4px rgba(0,255,0,0.5)",
                    }}
                  />
                  <span
                    data-music-animation
                    className="block w-[3px] bg-neon"
                    style={{
                      animation: "eq-bar-4 0.55s ease-in-out infinite",
                      boxShadow: "0 0 4px rgba(0,255,0,0.5)",
                    }}
                  />
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <div
                  className="relative w-12 h-12 border border-zinc-800 shrink-0 overflow-hidden bg-zinc-950 group"
                  style={{ borderRadius: 0 }}
                >
                  <Image
                    src={recentTrack?.albumImageUrl ?? FALLBACK_ALBUM_IMAGE}
                    alt={recentTrack?.album || "Offline Album Art"}
                    width={48}
                    height={48}
                    unoptimized
                    style={{ color: "inherit" }}
                    className="w-full h-full object-cover grayscale opacity-75 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-300"
                    loading="lazy"
                  />
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{ border: "1px solid rgba(255,255,255,0.08)" }}
                  />
                </div>

                <div className="flex-1 min-w-0">
                  {recentTrack?.songUrl ? (
                    <a
                      href={recentTrack.songUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block truncate font-mono text-xs text-zinc-300 hover:text-neon font-bold transition-colors uppercase"
                    >
                      {recentTrack.title || "MASA MASA"}
                    </a>
                  ) : (
                    <span className="block truncate font-mono text-xs text-zinc-300 font-bold uppercase">
                      {recentTrack?.title || "MASA MASA"}
                    </span>
                  )}
                  <p className="truncate font-mono text-[11px] text-zinc-500 uppercase mt-0.5">
                    {recentTrack?.artist || "THE ADAMS"}
                  </p>
                </div>

                <div
                  className="hidden min-[380px]:flex items-center gap-1.5 px-2 py-1 border border-zinc-800 bg-zinc-950 text-zinc-500 font-mono text-[10px] uppercase tracking-wider shrink-0"
                  title={recentTrack?.mode === "showcase" ? "Pilihan musik // Bukan status pemutaran langsung" : "Terakhir Diputar // Offline Archive"}
                >
                  <span className="w-1.5 h-1.5 bg-zinc-600 inline-block" />
                  <span>{recentTrack?.mode === "showcase" ? "MUSIC PICKS" : "LAST PLAYED"}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs">
          <SocialHighlightCards links={footerSocialLinks} />

          <div className="text-center sm:text-right text-zinc-500">
            <span>&copy; {new Date().getFullYear()} RIZQY NAUFAL PRADANA. </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
