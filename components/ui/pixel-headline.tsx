"use client";

import { useEffect, useMemo, useRef } from "react";
import { gsap } from "gsap";
import { createPixelWords } from "@/lib/pixel-headline";
import { cn } from "@/lib/utils";
import type { PixelHeadlineProps, PixelHeadlineRuntimeWord } from "@/types";

// Original adaptation of the public Pixel Headline preview, using GSAP.
export function PixelHeadline({ text, accentAfter, mutedWord, mutedClassName, active = true, className }: PixelHeadlineProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const words = useMemo(() => createPixelWords(text, accentAfter, mutedWord), [text, accentAfter, mutedWord]);

  useEffect(() => {
    const heading = headingRef.current;
    if (!heading) return;
    const pixels = Array.from(heading.querySelectorAll<SVGRectElement>("[data-pixel]"));
    const media = gsap.matchMedia();

    media.add({ reduce: "(prefers-reduced-motion: reduce)", normal: "(prefers-reduced-motion: no-preference)" }, (context) => {
      if (context.conditions?.reduce) {
        heading.dataset.pixelState = "static";
        gsap.set(pixels, { opacity: 1, x: 0, y: 0 });
        return;
      }
      heading.dataset.pixelState = "waiting";
      if (!active) {
        gsap.set(pixels, { opacity: 0 });
        return;
      }

      let visible = false;
      let assembled = false;
      let assembly: gsap.core.Tween | undefined;
      let shimmer: gsap.core.Timeline | undefined;
      let frame = 0;
      let pointerX = 0;
      let pointerY = 0;
      const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
      const accentColor = getComputedStyle(heading).getPropertyValue("--accent-neon").trim();
      const runtimeWords: PixelHeadlineRuntimeWord[] = Array.from(heading.querySelectorAll<SVGSVGElement>("svg"), (svg) => ({
        svg,
        pixels: Array.from(svg.querySelectorAll<SVGRectElement>("rect"), (element) => ({
          element,
          x: Number(element.getAttribute("x")) + 0.44,
          y: Number(element.getAttribute("y")) + 0.44,
          shifted: false,
        })),
      }));

      const start = () => context.add(() => {
        heading.dataset.pixelState = "assembling";
        shimmer = gsap.timeline({ paused: true });
        pixels.filter((_, index) => index % 43 === 7).forEach((pixel, index) => {
          shimmer!.to(pixel, {
            fill: pixel.closest("[data-pixel-accent]") ? "#f4f4f5" : accentColor,
            duration: 0.7,
            repeat: -1,
            yoyo: true,
            repeatDelay: 1.8,
            ease: "sine.inOut",
          }, index * 0.11);
        });
        assembly = gsap.fromTo(pixels, {
          opacity: 0,
          x: (index: number) => Math.sin(index * 12.9898) * 24,
          y: (index: number) => Math.cos(index * 7.233) * 18 + 10,
        }, {
          opacity: 1,
          x: 0,
          y: 0,
          duration: 1.05,
          delay: 0.25,
          stagger: (index: number) => ((index * 73) % 997) / 997 * 0.4,
          ease: "expo.out",
          onComplete: () => {
            assembled = true;
            heading.dataset.pixelState = "ready";
            if (visible && !document.hidden) shimmer?.play();
          },
        });
      });

      const updatePlayback = () => {
        if (!visible || document.hidden) {
          assembly?.pause();
          shimmer?.pause();
        } else if (!assembly) start();
        else {
          assembly.resume();
          if (assembled) shimmer?.resume();
        }
      };

      const resetPointer = () => {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        runtimeWords.forEach((word) => word.pixels.forEach((pixel) => {
          if (!pixel.shifted) return;
          pixel.moveX?.(0);
          pixel.moveY?.(0);
          pixel.shifted = false;
        }));
      };

      const updatePointer = () => {
        frame = 0;
        if (!assembled || !visible || document.hidden) return;
        const radius = 65;
        runtimeWords.forEach((word) => {
          const bounds = word.svg.getBoundingClientRect();
          const viewBox = word.svg.viewBox.baseVal;
          const scale = bounds.width / viewBox.width;
          word.pixels.forEach((pixel) => {
            const dx = bounds.left + (pixel.x - viewBox.x) * scale - pointerX;
            const dy = bounds.top + (pixel.y - viewBox.y) * scale - pointerY;
            const distance = Math.hypot(dx, dy);
            const near = distance < radius;
            if (!near && !pixel.shifted) return;
            if (!pixel.moveX) context.add(() => {
              pixel.moveX = gsap.quickTo(pixel.element, "x", { duration: 0.65, ease: "elastic.out(1, 0.6)" });
              pixel.moveY = gsap.quickTo(pixel.element, "y", { duration: 0.65, ease: "elastic.out(1, 0.6)" });
            });
            const force = near ? Math.pow(1 - distance / radius, 2) * 2.8 : 0;
            pixel.moveX?.(distance > 0 ? dx / distance * force : force);
            pixel.moveY?.(distance > 0 ? dy / distance * force : -force);
            pixel.shifted = near;
          });
        });
      };

      const onPointerMove = (event: PointerEvent) => {
        if (event.pointerType === "touch" || !finePointer.matches || !assembled) return;
        pointerX = event.clientX;
        pointerY = event.clientY;
        if (!frame) frame = requestAnimationFrame(updatePointer);
      };

      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (!visible) resetPointer();
        updatePlayback();
      }, { threshold: 0.08 });
      observer.observe(heading);
      document.addEventListener("visibilitychange", updatePlayback);
      heading.addEventListener("pointermove", onPointerMove);
      heading.addEventListener("pointerleave", resetPointer);
      window.addEventListener("resize", resetPointer, { passive: true });

      return () => {
        observer.disconnect();
        document.removeEventListener("visibilitychange", updatePlayback);
        heading.removeEventListener("pointermove", onPointerMove);
        heading.removeEventListener("pointerleave", resetPointer);
        window.removeEventListener("resize", resetPointer);
        if (frame) cancelAnimationFrame(frame);
      };
    }, heading);

    return () => media.revert();
  }, [active, words]);

  return (
    <h1 ref={headingRef} data-pixel-headline className={cn("text-left", className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="flex flex-wrap items-start justify-start gap-x-[0.6em]">
        {words.map((word, wordIndex) => (
          <span key={`${word.text}-${wordIndex}`} data-pixel-accent={word.accent ? "" : undefined}
            className={cn("inline-flex h-[1.25em] shrink-0 items-center", word.accent && "text-neon", word.muted && (mutedClassName ?? "text-zinc-500"))}>
            <svg aria-hidden="true" focusable="false" viewBox={`-0.1 -0.5 ${word.width + 0.2} 9`}
              className="block h-[0.9em] overflow-visible" style={{ width: `${(word.width + 0.2) / 10}em` }}>
              {word.pixels.map((pixel, index) => (
                <rect key={index} data-pixel x={pixel.x} y={pixel.y} width="0.88" height="0.88" rx="0.06" fill="currentColor" />
              ))}
            </svg>
          </span>
        ))}
      </span>
    </h1>
  );
}
