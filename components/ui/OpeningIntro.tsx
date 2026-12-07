"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useLenis } from "lenis/react";
import { ArrowUpRight } from "lucide-react";
import { siteContent, uiContent } from "@/data/content";
import { useHydrated } from "@/lib/use-hydrated";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import type { OpeningIntroProps } from "@/types";

// Original implementation inspired by the public Elias Author Hero preview.
// Fixed geometry keeps the server and the first client render identical.
const inkSpots = [
  { cx: 455, cy: 465, radius: 650, delay: 0.03 },
  { cx: 550, cy: 475, radius: 640, delay: 0.08 },
  { cx: 475, cy: 550, radius: 655, delay: 0.05 },
  { cx: 540, cy: 535, radius: 645, delay: 0.1 },
];

export function OpeningIntro({ onReveal, onComplete }: OpeningIntroProps) {
  const [revealing, setRevealing] = useState(false);
  const completedRef = useRef(false);
  const lenis = useLenis();
  const hydrated = useHydrated();
  const reducedMotion = usePrefersReducedMotion();
  const maskId = useId().replace(/:/g, "");
  const nameParts = siteContent.profile.name.trim().split(/\s+/);
  const nameLines = [nameParts[0], nameParts.slice(1).join(" ")].filter(Boolean);

  const complete = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  }, [onComplete]);

  const skip = useCallback(() => {
    complete();
    requestAnimationFrame(() => document.getElementById("main-content")?.focus({ preventScroll: true }));
  }, [complete]);

  useEffect(() => {
    const revealTimer = window.setTimeout(() => {
      setRevealing(true);
      onReveal();
    }, 2500);
    // Never leave an overlay blocking the page if an animation is interrupted.
    const safetyTimer = window.setTimeout(complete, 6000);
    return () => {
      window.clearTimeout(revealTimer);
      window.clearTimeout(safetyTimer);
    };
  }, [onReveal, complete]);

  useEffect(() => {
    const body = document.body;
    const previousOverflow = body.style.overflow;
    const previousPadding = body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    const wasStopped = lenis?.isStopped ?? false;
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${Number.parseFloat(getComputedStyle(body).paddingRight) + scrollbarWidth}px`;
    }
    body.style.overflow = "hidden";
    lenis?.stop();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" || event.key === "Tab") {
        event.preventDefault();
        skip();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPadding;
      document.removeEventListener("keydown", onKeyDown);
      lenis?.resize();
      if (!wasStopped) lenis?.start();
    };
  }, [lenis, skip]);

  return (
    <div data-opening-intro className="fixed inset-0 z-[120] isolate overflow-hidden overscroll-none">
      <svg aria-hidden="true" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-0 h-full w-full">
        <defs>
          <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1000" style={{ maskType: "luminance" }}>
            <rect width="1000" height="1000" fill="white" />
            {inkSpots.map((spot, index) => (
              <motion.circle key={index} cx={spot.cx} cy={spot.cy} fill="black"
                initial={{ r: 0 }} animate={{ r: revealing ? spot.radius : 0 }}
                transition={{ duration: reducedMotion ? 0 : 1, delay: !reducedMotion && revealing ? spot.delay : 0, ease: [0.76, 0, 0.24, 1] }} />
            ))}
            <motion.circle cx="500" cy="500" fill="black" initial="covered" animate={revealing ? "revealed" : "covered"}
              variants={{ covered: { r: 0 }, revealed: { r: 760 } }}
              transition={{ duration: reducedMotion ? 0 : 2, ease: [0.76, 0, 0.24, 1] }}
              onAnimationComplete={(definition) => { if (definition === "revealed") complete(); }} />
          </mask>
        </defs>
        <rect width="1000" height="1000" fill="#09090b" mask={`url(#${maskId})`} />
      </svg>

      <motion.div aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: revealing ? 0 : 1 }} transition={{ duration: reducedMotion ? 0 : 0.35 }}
        className="pointer-events-none absolute inset-0 flex flex-col justify-between px-4 py-6 sm:px-10 sm:py-9">
        <p className="max-w-lg font-mono text-[9px] uppercase leading-relaxed tracking-[0.2em] text-zinc-400 sm:text-[11px]">
          {siteContent.profile.role}
        </p>
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-3 pb-8 sm:gap-5">
          {nameLines.map((line, index) => (
            <motion.div key={line} initial={{ opacity: 0, y: 36 }} animate={{ opacity: revealing ? 0 : 1, y: revealing ? -30 : 0 }}
              transition={{ duration: reducedMotion ? 0 : revealing ? 0.35 : 0.8, delay: reducedMotion || revealing ? 0 : 0.12 + index * 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="relative whitespace-nowrap text-center font-sans font-black uppercase leading-[0.88] tracking-[-0.06em]"
              style={{ fontSize: `clamp(1.25rem, ${Math.min(22, 134 / line.length)}vw, ${Math.min(19, 100 / line.length)}rem)` }}>
              <span className="block text-transparent" style={{ WebkitTextStrokeWidth: index === 0 ? "clamp(1px, 0.14vw, 2px)" : "1px", WebkitTextStrokeColor: index === 0 ? "var(--accent-neon)" : "#f4f4f5" }}>{line}</span>
              <motion.span className={`absolute inset-0 block ${index === 0 ? "text-neon" : "text-zinc-100"}`}
                initial={{ clipPath: "inset(100% 0 0 0)" }} animate={{ clipPath: "inset(0% 0 0 0)" }}
                transition={{ duration: reducedMotion ? 0 : 0.6, delay: reducedMotion ? 0 : 0.55 + index * 0.12, ease: [0.22, 1, 0.36, 1] }}>
                {line}
              </motion.span>
            </motion.div>
          ))}
        </div>
        <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-zinc-500 sm:text-[11px]">{siteContent.profile.location}</p>
      </motion.div>

      <motion.button type="button" aria-label={uiContent.intro.skipLabel} disabled={!hydrated} onClick={skip} initial={{ opacity: 0 }} animate={{ opacity: revealing ? 0 : 1 }}
        transition={{ duration: reducedMotion ? 0 : 0.25, delay: reducedMotion || revealing ? 0 : 0.3 }}
        className="absolute bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 flex min-h-11 items-center gap-2 px-3 font-mono text-[10px] uppercase tracking-widest text-zinc-400 transition-colors hover:text-neon sm:right-8 sm:text-xs">
        {uiContent.intro.skip}
        <ArrowUpRight className="size-4" aria-hidden="true" />
      </motion.button>
    </div>
  );
}
