"use client";

import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import styles from "./glowing-shadow.module.css";

export interface GlowingShadowProps {
  children: ReactNode;
  className?: string;
  /** Omit to follow the device; an explicit choice is local to this instance. */
  motionEnabled?: boolean;
  /** Match the wrapped surface without imposing a width or aspect ratio. */
  radius?: number;
}

// Adapted from the supplied GlowingShadow: keep the orbiting, blurred light,
// but use the portfolio's neon green and leave content in normal document flow.
export function GlowingShadow({
  children,
  className,
  motionEnabled,
  radius = 26,
}: GlowingShadowProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const allowsMotion = motionEnabled ?? !prefersReducedMotion;

  return (
    <div
      data-glowing-shadow
      data-glow-motion={allowsMotion ? "on" : "off"}
      className={cn(styles.container, className)}
      style={{ "--glowing-shadow-radius": `${radius}px` } as CSSProperties}
    >
      <span aria-hidden="true" data-glow-layer="halo" className={styles.glow}>
        <span className={styles.ring}>
          <span data-glow-layer="orbit" className={styles.orbit} />
        </span>
      </span>
      <div data-glow-content className={styles.content}>{children}</div>
    </div>
  );
}
