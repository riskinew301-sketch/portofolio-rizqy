"use client";

import React, { useEffect, useState } from "react";
import { siteContent, uiContent } from "@/data/content";
import { useHydrated } from "@/lib/use-hydrated";
import {
  Copy,
  Mail,
  MapPin,
  Clock,
} from "lucide-react";
import { GithubIcon, LinkedinIcon, InstagramIcon } from "@/components/ui/BrandIcons";
import { PixelHeadline } from "@/components/ui/pixel-headline";

export default function ContactPage() {
  const hydrated = useHydrated();
  const [copyMessage, setCopyMessage] = useState("");

  useEffect(() => {
    if (!copyMessage) return;
    const timer = window.setTimeout(() => setCopyMessage(""), 4000);
    return () => window.clearTimeout(timer);
  }, [copyMessage]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(siteContent.profile.email);
      setCopyMessage(uiContent.contact.copied);
    } catch {
      setCopyMessage(uiContent.contact.copyError);
    }
  };

  return (
    <div className="w-full min-h-screen py-12 sm:py-16 lg:py-24 px-4 sm:px-6 bg-zinc-950 text-zinc-100 border-b border-zinc-800">
      <div className="max-w-6xl mx-auto space-y-16">
        {/* ── Page Header ── */}
        <div className="border-b border-zinc-800 pb-10 space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-neon">
            <span className="w-2 h-2 bg-neon" />
            <span>COMMUNICATION CHANNEL</span>
          </div>

          <PixelHeadline
            text="Initiate Connection"
            accentAfter=" "
            className="font-mono text-4xl sm:text-5xl md:text-6xl font-black text-zinc-100 tracking-tight leading-tight"
          />

          <p className="max-w-2xl text-base sm:text-lg text-zinc-300 font-sans leading-relaxed">
            Terbuka untuk kolaborasi pengembangan antarmuka web, rekayasa fullstack, konsultasi infrastruktur jaringan, serta undangan pembicara / kegiatan Google Student Ambassador 2026.
          </p>
        </div>

        {/* ── Contact information and direct links ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
          {/* Direct contact and location information */}
          <div className="min-w-0 space-y-8">
            <div className="p-5 sm:p-8 border border-zinc-800 bg-zinc-900/40 space-y-6 sharp-card">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-neon">
                <span>DIRECT ACCESS & INFO</span>
              </div>

              <div className="space-y-4">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
                    PRIMARY EMAIL
                  </span>
                  <a
                    href={`mailto:${siteContent.profile.email}`}
                    className="block font-mono text-base sm:text-lg text-zinc-100 hover:text-neon transition-colors mt-0.5"
                  >
                    {siteContent.profile.email}
                  </a>
                  <button type="button" disabled={!hydrated} onClick={copyEmail} className="mt-2 inline-flex min-h-11 items-center gap-2 font-mono text-xs text-neon hover:underline">
                    <Copy className="size-4" aria-hidden="true" />
                    {uiContent.contact.copy}
                  </button>
                  <p role="status" className="min-h-4 font-mono text-xs text-zinc-400">{copyMessage}</p>
                </div>

                <div className="pt-3 border-t border-zinc-800/80">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
                    BASE LOCATION
                  </span>
                  <div className="flex items-center gap-2 text-sm font-mono text-zinc-200 mt-0.5">
                    <MapPin className="w-4 h-4 text-neon" />
                    <span>{siteContent.profile.location}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-zinc-800/80">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
                    RESPONSE WINDOW
                  </span>
                  <div className="flex items-center gap-2 text-sm font-mono text-zinc-300 mt-0.5">
                    <Clock className="w-4 h-4 text-neon" />
                    <span>&lt; 24 Jam (Hari Kerja / GMT+7)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Direct email and verified social profiles */}
          <div className="min-w-0 space-y-3">
            <h2 className="font-mono text-xs uppercase tracking-widest text-zinc-400">
              EMAIL &amp; VERIFIED SOCIAL PROFILES
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <a
                href={`mailto:${siteContent.profile.email}`}
                aria-label={`Kirim email ke ${siteContent.profile.email}`}
                className="min-h-16 p-3.5 border border-zinc-800 bg-zinc-900/40 hover:border-neon hover:text-neon focus-visible:border-neon focus-visible:text-neon transition-colors sharp-card flex items-center justify-center gap-2 font-mono text-xs"
              >
                <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Email</span>
              </a>
              <a
                href={siteContent.profile.github}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-16 p-3.5 border border-zinc-800 bg-zinc-900/40 hover:border-neon hover:text-neon focus-visible:border-neon focus-visible:text-neon transition-colors sharp-card flex items-center justify-center gap-2 font-mono text-xs"
              >
                <GithubIcon className="w-4 h-4" />
                <span>GitHub</span>
              </a>
              <a
                href={siteContent.profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-16 p-3.5 border border-zinc-800 bg-zinc-900/40 hover:border-neon hover:text-neon focus-visible:border-neon focus-visible:text-neon transition-colors sharp-card flex items-center justify-center gap-2 font-mono text-xs"
              >
                <LinkedinIcon className="w-4 h-4" />
                <span>LinkedIn</span>
              </a>
              <a
                href={siteContent.profile.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-16 p-3.5 border border-zinc-800 bg-zinc-900/40 hover:border-neon hover:text-neon focus-visible:border-neon focus-visible:text-neon transition-colors sharp-card flex items-center justify-center gap-2 font-mono text-xs"
              >
                <InstagramIcon className="w-4 h-4" />
                <span>Instagram</span>
              </a>
            </div>
            <p className="text-sm leading-relaxed text-zinc-400">
              Email akan terbuka di aplikasi pilihanmu; alamat pengirim mengikuti akun yang kamu gunakan di sana.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
