"use client";

import type { ButtonHTMLAttributes, CSSProperties } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import styles from "./shiny-button.module.css";

export interface ShinyButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
  label?: string;
  fillColor?: string;
  labelColor?: string;
  accentColor?: string;
  accentSoftColor?: string;
  sweepDuration?: number;
  easeDuration?: number;
  arcWidth?: number;
  cornerRadius?: number;
  showSpeckle?: boolean;
  showSheen?: boolean;
  speckleOpacity?: number;
}

function bounded(value: number, fallback: number, min: number, max: number) {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
}

/** The supplied shiny treatment, with square defaults and native link composition. */
export function ShinyButton({
  asChild = false,
  label = "Get Started",
  children,
  className,
  style,
  type = "button",
  fillColor = "#141416",
  labelColor = "#e4e4e7",
  accentColor = "var(--accent-neon)",
  accentSoftColor = "#d9ffd9",
  sweepDuration = 3,
  easeDuration = 0.8,
  arcWidth = 5,
  cornerRadius = 0,
  showSpeckle = true,
  showSheen = true,
  speckleOpacity = 0.25,
  ...props
}: ShinyButtonProps) {
  const reducedMotion = usePrefersReducedMotion();
  const Component = asChild ? Slot : "button";

  return (
    <Component
      {...props}
      type={asChild ? undefined : type}
      className={cn(styles.button, className)}
      data-shiny-button=""
      data-reduced-motion={reducedMotion ? "true" : "false"}
      data-shiny-speckle={showSpeckle ? "true" : "false"}
      data-shiny-sheen={showSheen ? "true" : "false"}
      style={{
        "--shiny-fill": fillColor,
        "--shiny-label": labelColor,
        "--shiny-accent": accentColor,
        "--shiny-accent-soft": accentSoftColor,
        "--shiny-duration": `${bounded(sweepDuration, 3, 0.1, 60)}s`,
        "--shiny-ease": `${bounded(easeDuration, 0.8, 0, 10)}s`,
        "--shiny-arc": `${bounded(arcWidth, 5, 1, 25)}%`,
        "--shiny-radius": `${bounded(cornerRadius, 0, 0, 999)}px`,
        "--shiny-speckle-opacity": bounded(speckleOpacity, 0.25, 0, 1),
        ...style,
      } as CSSProperties}
    >
      {asChild ? children : <span>{children ?? label}</span>}
    </Component>
  );
}

export default ShinyButton;
