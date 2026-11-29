"use client";

import React from "react";
import Image from "next/image";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/Accordion";
import { Button } from "@/components/ui/button";
import { siteContent } from "@/data/content";
import { ShieldCheck, ExternalLink, Award } from "lucide-react";

/**
 * CertificateAccordion — adapted from 21st.dev accordion-03
 * Displays professional certifications with split-panel layout:
 *  Left → description, issuer badge, credential link
 *  Right → stylized certificate preview card
 *
 * Themed for zinc-950 dark mode with cyan-400 accents and softly rounded surfaces.
 */
export function CertificateAccordion() {
  const certs = siteContent.certifications;

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950/80">
      <Accordion
        type="single"
        defaultValue={certs[0]?.id}
        collapsible
        className="w-full"
      >
        {certs.map((cert) => (
          <AccordionItem
            key={cert.id}
            value={cert.id}
            className="relative border-b border-zinc-800 last:border-b-0"
          >
            {/* ── Trigger Row ── */}
            <AccordionTrigger className="px-4 sm:px-6 hover:no-underline group cursor-pointer gap-3">
              <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-zinc-800 bg-zinc-100 p-1.5 text-zinc-400 transition-colors group-data-[state=open]:border-neon group-data-[state=open]:text-neon group-hover:border-zinc-700">
                  {cert.logoUrl ? (
                    <Image
                      src={cert.logoUrl}
                      alt={`${cert.issuer} logo`}
                      width={40}
                      height={40}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <Award className="h-4 w-4" />
                  )}
                </div>
                <div className="min-w-0 text-left">
                  <h4 className="font-mono text-sm font-semibold text-zinc-100 group-hover:text-neon transition-colors leading-snug">
                    {cert.title}
                  </h4>
                  <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-zinc-400 font-mono">
                    <span>{cert.issuer}</span>
                    <span className="text-zinc-600">•</span>
                    <span className="text-zinc-500">{cert.year}</span>
                    <span className="rounded-full border border-zinc-800 bg-zinc-900 px-2 py-0.5 text-[10px] uppercase tracking-wider text-zinc-300">
                      {cert.category}
                    </span>
                  </div>
                </div>
              </div>
            </AccordionTrigger>

            {/* ── Expandable Content (split-panel) ── */}
            <AccordionContent className="text-zinc-300 w-full">
              <div className="grid md:grid-cols-2">
              {/* Left Panel: Description + CTA */}
              <div className="min-w-0 px-4 sm:px-6 space-y-5 pb-6">
                <p className="text-sm leading-relaxed">
                  Sertifikat ini diterbitkan oleh{" "}
                  <span className="text-zinc-100 font-semibold">
                    {cert.issuer}
                  </span>{" "}
                  pada {cert.year} sebagai bukti pembelajaran di bidang{" "}
                    <span className="inline-block rounded-full border border-zinc-800 bg-zinc-900 px-2 py-0.5 font-mono text-xs text-neon">
                    {cert.category.toUpperCase()}
                  </span>
                  .
                </p>

                <div className="flex items-center gap-2 text-xs font-mono text-neon">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Verified Credential</span>
                </div>

                {cert.credentialUrl && cert.credentialUrl !== "#" && <Button
                  variant="outline"
                  className="min-h-11 max-w-full rounded-full border-zinc-700 bg-zinc-900 text-xs font-mono uppercase tracking-wider text-zinc-200 hover:border-neon hover:text-neon"
                  asChild
                >
                  <a
                    href={cert.credentialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="w-3.5 h-3.5 mr-2" />
                    View Credential
                  </a>
                </Button>}
              </div>

              {/* Right Panel: Certificate Preview Card */}
              <div className="min-w-0 border-t md:border-t-0 md:border-l border-zinc-800 bg-zinc-900/30 flex items-center justify-center p-4 sm:p-6">
                {cert.imageUrl ? (
                  <div className="group/cert relative aspect-[4/3] w-full max-w-[380px] overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950">
                    <Image
                      src={cert.imageUrl}
                      alt={`${cert.title} certificate`}
                      fill
                      sizes="(max-width: 768px) 90vw, 380px"
                      className="object-contain p-2 transition-transform duration-300 group-hover/cert:scale-[1.02]"
                    />
                  </div>
                ) : (
                  <div className="group/cert relative flex aspect-[4/3] w-full max-w-[380px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
                    <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-neon/60 via-neon to-neon/60" />
                    <Award className="mb-3 h-8 w-8 text-neon/40" />
                    <span className="font-mono text-[9px] uppercase tracking-widest text-zinc-500">
                      CERTIFICATE ID
                    </span>
                    <span className="mt-1.5 font-mono text-base font-bold tracking-wide text-neon">
                      {cert.id.replace("cert-", "").toUpperCase()}
                    </span>
                    <span className="mt-1 font-mono text-[10px] text-zinc-400">
                      ISSUED {cert.year}
                    </span>
                    <div className="absolute inset-0 bg-neon/[0.03] opacity-0 transition-opacity duration-300 group-hover/cert:opacity-100" />
                  </div>
                )}
              </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
