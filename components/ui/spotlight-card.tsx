"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import styles from "./spotlight-card.module.css";

type SpotlightCardProps = React.ComponentPropsWithoutRef<"div">;

const updateSpotlightPosition = (event: React.PointerEvent<HTMLDivElement>) => {
  const card = event.currentTarget;
  const bounds = card.getBoundingClientRect();

  card.style.setProperty("--spotlight-x", `${event.clientX - bounds.left}px`);
  card.style.setProperty("--spotlight-y", `${event.clientY - bounds.top}px`);
};

export function SpotlightCard({
  children,
  className,
  onPointerEnter,
  onPointerMove,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  ...props
}: SpotlightCardProps) {
  return (
    <div
      {...props}
      data-spotlight-card=""
      className={cn("rounded-2xl border border-zinc-800 bg-zinc-900/70", styles.card, className)}
      onPointerEnter={(event) => {
        updateSpotlightPosition(event);
        if (event.pointerType !== "touch") {
          event.currentTarget.dataset.spotlightActive = "true";
        }
        onPointerEnter?.(event);
      }}
      onPointerMove={(event) => {
        updateSpotlightPosition(event);
        onPointerMove?.(event);
      }}
      onPointerDown={(event) => {
        updateSpotlightPosition(event);
        event.currentTarget.dataset.spotlightActive = "true";
        onPointerDown?.(event);
      }}
      onPointerUp={(event) => {
        if (event.pointerType !== "mouse") {
          delete event.currentTarget.dataset.spotlightActive;
        }
        onPointerUp?.(event);
      }}
      onPointerLeave={(event) => {
        delete event.currentTarget.dataset.spotlightActive;
        onPointerLeave?.(event);
      }}
      onPointerCancel={(event) => {
        delete event.currentTarget.dataset.spotlightActive;
        onPointerCancel?.(event);
      }}
    >
      {children}
    </div>
  );
}
