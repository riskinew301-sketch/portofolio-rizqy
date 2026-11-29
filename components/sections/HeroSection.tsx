"use client";

import React from "react";
import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { siteContent } from "@/data/content";
import { Avatar } from "@/components/ui/Avatar";
import { ElectricGaze } from "@/components/ui/ElectricGaze";
import { PixelHeadline } from "@/components/ui/pixel-headline";
import type { HeroSectionProps } from "@/types";

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } },
};

export const HeroSection: React.FC<HeroSectionProps> = ({ ready = true }) => {
  return (
    <section className="relative min-h-[calc(100svh-4rem)] flex items-center overflow-hidden border-b border-zinc-800 bg-zinc-950">
      {/* ── Electric Gaze dithered portrait — pinned to right side ── */}
      <div aria-hidden="true" className="absolute top-0 right-0 h-full w-full opacity-35 md:w-[65%] md:opacity-70 lg:w-[55%] lg:opacity-100 pointer-events-none">
        <ElectricGaze imageSrc={siteContent.profile.avatarUrl} />
      </div>

      {/* ── Gradient overlay: solid left → transparent right for text readability ── */}
      <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/90 to-transparent pointer-events-none" />

      {/* ── Hero Content ── */}
      <div className="relative z-10 max-w-6xl mx-auto w-full min-w-0 px-4 sm:px-6 py-8 sm:py-12 lg:py-16">
        <motion.div
          data-hero-reveal
          initial="hidden"
          animate={ready ? "visible" : "hidden"}
          variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
          transition={{ duration: 0.8, ease: "easeOut", delayChildren: 0.05, staggerChildren: 0.12 }}
          className="max-w-2xl space-y-8"
        >
          {/* Status & Dynamic Avatar Badge */}
          <motion.div variants={itemVariants} className="flex flex-wrap items-center gap-4">
            <Avatar
              src={siteContent.profile.avatarUrl}
              name={siteContent.profile.name}
              role="Google Student Ambassador 2026"
              size="lg"
              showRoleBadge={true}
            />
          </motion.div>

          {/* Main Headline */}
          <motion.div variants={itemVariants} className="space-y-4">
            <PixelHeadline
              text={siteContent.profile.headline}
              accentAfter="|"
              active={ready}
              className="font-mono text-4xl sm:text-5xl md:text-6xl font-black text-zinc-100 tracking-tight leading-tight"
            />
          </motion.div>

          {/* Bio Summary */}
          <motion.p variants={itemVariants} className="text-base sm:text-lg text-zinc-300 font-sans leading-relaxed">
            {siteContent.profile.bio}
          </motion.p>

          {/* CTA Buttons */}
          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-4 pt-4">
            <Link
              href="/projects"
              className="inline-flex min-h-12 justify-center items-center gap-2 px-6 py-3.5 bg-neon text-zinc-950 font-mono text-xs font-bold uppercase tracking-widest hover:bg-neon/80 transition-colors sharp-card"
            >
              <span>Explore Projects</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>

            <Link
              href="/contact"
              className="inline-flex min-h-12 justify-center items-center gap-2 px-6 py-3.5 border border-zinc-700 bg-zinc-900/80 backdrop-blur-sm text-zinc-200 font-mono text-xs font-bold uppercase tracking-widest hover:border-neon hover:text-neon transition-colors sharp-card"
            >
              <span>Get In Touch</span>
            </Link>

            <Link
              href="/journal"
              className="inline-flex min-h-12 justify-center items-center gap-2 px-5 py-3.5 text-zinc-400 font-mono text-xs uppercase tracking-widest hover:text-zinc-100 transition-colors"
            >
              <span>Read Technical Journal →</span>
            </Link>
          </motion.div>
        </motion.div>
      </div>

      {/* Streetwear / Cyber Aesthetic Corner Grid Indicator */}
      <div className="absolute bottom-4 right-6 hidden lg:flex items-center gap-4 font-mono text-[10px] text-zinc-500 uppercase tracking-widest pointer-events-none z-10">
        <span>EST. 2026 // UMBY INFORMATICS</span>
        <span>•</span>
        <span>NETWORKING TO SOFTWARE</span>
      </div>
    </section>
  );
};
