"use client";

import React, { useEffect, useState } from "react";
import { siteContent, uiContent } from "@/data/content";
import { useHydrated } from "@/lib/use-hydrated";
import {
  Copy,
  Mail,
} from "lucide-react";
import AppIcons from "@/components/ui/boxy-app-icons";
import { PixelHeadline } from "@/components/ui/pixel-headline";
import { WorkflowBuilderCard } from "@/components/ui/workflow-builder-card";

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
      <div className="max-w-6xl mx-auto space-y-16 max-lg:space-y-10">
        <div className="border-b border-zinc-800 pb-10 space-y-4 max-lg:pb-6">
          <div className="text-xs font-mono uppercase tracking-widest text-neon">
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 md:max-lg:grid-cols-2 md:max-lg:gap-6 items-start">
          <div className="min-w-0 space-y-8">
            <WorkflowBuilderCard
              eyebrow="DIRECT ACCESS & INFO"
              title={siteContent.profile.email}
              titleLabel="EMAIL"
              titleHref={`mailto:${siteContent.profile.email}`}
              description="Kontak langsung untuk diskusi proyek dan kolaborasi pengembangan web atau jaringan."
              tags={["Fullstack", "Jaringan", "Kolaborasi"]}
              details={[
                { label: "LOCATION", value: siteContent.profile.location },
                { label: "RESPONSE WINDOW", value: "24 Jam" },
              ]}
              icon={<Mail className="size-5" />}
              detailLabel="Detail kontak"
              actions={(
                <>
                  <button type="button" disabled={!hydrated} onClick={copyEmail} className="inline-flex min-h-11 items-center gap-2 font-mono text-xs text-neon hover:underline">
                    <Copy className="size-4" aria-hidden="true" />
                    {uiContent.contact.copy}
                  </button>
                  <p role="status" className="min-h-4 font-mono text-xs text-zinc-400">{copyMessage}</p>
                </>
              )}
            />
          </div>

          <div className="min-w-0 space-y-3">
            <h2 className="font-mono text-xs uppercase tracking-widest text-zinc-400">
              EMAIL &amp; VERIFIED SOCIAL PROFILES
            </h2>
            <AppIcons
              email={siteContent.profile.email}
              github={siteContent.profile.github}
              linkedin={siteContent.profile.linkedin}
              instagram={siteContent.profile.instagram}
            />
            <p className="text-sm leading-relaxed text-zinc-400">
              Email akan terbuka di aplikasi pilihanmu, alamat pengirim mengikuti akun yang kamu gunakan di sana.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
