"use client";

import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { motion, useSpring } from "motion/react";
import {
  type CSSProperties,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useId,
  useSyncExternalStore,
} from "react";

const DEFAULT_BLUR = 11;
const DEFAULT_RADIUS = 26;
const DEFAULT_REFRACTION = 24;
const DEFAULT_RIM_WIDTH = 12;
const DEFAULT_TINT = "oklch(1 0 0 / 0.1)";

const HOVER_QUERY = "(any-hover: hover) and (any-pointer: fine)";
const SPECULAR_SIZE = 260;
const SPECULAR_BASE_X = 0.3;
const SPECULAR_BASE_Y = 0.28;
const SWEEP_WIDTH = 42;
const RIM_SHIFT = 6;
const CONTENT_PADDING_MIN = 20;
const CONTENT_PADDING_GAP = 10;
const INNER_RADIUS_MIN = 6;
// A nearly sharp rim preserves the bend instead of smearing it into frost.
const RIM_BLUR_RATIO = 0.12;

const SPRING = { damping: 34, mass: 0.5, stiffness: 250 } as const;
const HOVER_SCALE = 1.006;
const DEFAULT_HOVER_LIFT = 3;

const SPECULAR_GRADIENT =
  "radial-gradient(closest-side, oklch(1 0 0 / 0.3), oklch(1 0 0 / 0.07) 48%, transparent 74%)";
const SWEEP_GRADIENT =
  "linear-gradient(to bottom, oklch(1 0 0 / 0.92), oklch(1 0 0 / 0.22) 55%, transparent)";
const SWEEP_MASK =
  "linear-gradient(90deg, transparent, oklch(0 0 0) 42%, oklch(0 0 0) 58%, transparent)";
const CHROMATIC_RIM =
  "linear-gradient(125deg, oklch(0.84 0.12 215 / 0.4) 0%, transparent 36%, transparent 64%, oklch(0.78 0.15 340 / 0.34) 100%)";
const BODY_EDGE =
  "inset 0 1px 0 oklch(1 0 0 / 0.22), inset 0 0 0 1px oklch(1 0 0 / 0.07)";
const BOTTOM_SHADE =
  "linear-gradient(to bottom, transparent 48%, oklch(0 0 0 / 0.2) 100%)";
const INNER_RING =
  "inset 0 1px 0 oklch(1 0 0 / 0.55), inset 0 0 0 1px oklch(1 0 0 / 0.15), inset 0 -1px 0 oklch(1 0 0 / 0.12)";
const DROP_SHADOW =
  "0 26px 60px -26px oklch(0 0 0 / 0.6), 0 10px 26px -18px oklch(0 0 0 / 0.45)";

function subscribeToMediaQuery(query: string, onChange: () => void) {
  if (typeof window === "undefined" || !window.matchMedia) return () => undefined;
  const media = window.matchMedia(query);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

const subscribeToHover = (onChange: () => void) => subscribeToMediaQuery(HOVER_QUERY, onChange);
const getHoverSnapshot = () =>
  typeof window !== "undefined" && !!window.matchMedia?.(HOVER_QUERY).matches;
const getServerSnapshot = () => false;
const subscribeToCapabilities = () => () => undefined;

function getDisplacementSnapshot() {
  if (typeof CSS === "undefined" || typeof CSS.supports !== "function") return false;
  // Probe syntax independently of instance IDs. Browsers without URL-filter
  // support retain the sharp blurred rim instead of an invalid declaration.
  const probe = "url(#glass-refraction-probe) blur(2px)";
  return CSS.supports("backdrop-filter", probe) || CSS.supports("-webkit-backdrop-filter", probe);
}

/** Clip a layer to the border ring so only the rim samples the raw backdrop. */
const ringMask = (width: number): CSSProperties => ({
  boxSizing: "border-box",
  maskClip: "content-box, border-box",
  maskComposite: "exclude",
  maskImage:
    "linear-gradient(oklch(0 0 0), oklch(0 0 0)), linear-gradient(oklch(0 0 0), oklch(0 0 0))",
  padding: width,
  WebkitMaskClip: "content-box, border-box",
  WebkitMaskComposite: "xor",
  WebkitMaskImage:
    "linear-gradient(oklch(0 0 0), oklch(0 0 0)), linear-gradient(oklch(0 0 0), oklch(0 0 0))",
});

export interface GlassCardProps {
  /** Backdrop blur strength of the pane body, in px. */
  blur?: number;
  /** Draw the polished inner-edge highlight. */
  border?: boolean;
  children: ReactNode;
  className?: string;
  /** Hover lift in px; defaults to the supplied component's subtle 3px lift. */
  hoverLift?: number;
  /** Track the pointer for the light sweep and subtle hover lift. */
  interactive?: boolean;
  /** Explicit local choice; omitted means follow the device's reduced motion. */
  motionEnabled?: boolean;
  /** Corner radius in px. */
  radius?: number;
  /** Refractive rim displacement in px; 0 removes the bend, not the rim. */
  refraction?: number;
  /** Thickness of the refractive rim, in px. */
  rimWidth?: number;
  /** Cast a layered drop shadow beneath the pane. */
  shadow?: boolean;
  /** Render the specular highlight and top-edge sweep. */
  specular?: boolean;
  /** Frosted body tint (any valid CSS color). */
  tint?: string;
}

// Based on the user-supplied GlassCard; no demo backdrop or content added.
export default function GlassCard({
  blur = DEFAULT_BLUR,
  border = true,
  children,
  className,
  hoverLift = DEFAULT_HOVER_LIFT,
  interactive = true,
  motionEnabled,
  radius = DEFAULT_RADIUS,
  refraction = DEFAULT_REFRACTION,
  rimWidth = DEFAULT_RIM_WIDTH,
  shadow = true,
  specular = true,
  tint = DEFAULT_TINT,
}: GlassCardProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const allowsMotion = motionEnabled ?? !prefersReducedMotion;
  const rawId = useId();
  const filterId = `glass-refraction-${rawId.replace(/:/g, "")}`;
  // External snapshots keep browser capability detection SSR-safe without
  // synchronous setState calls in effects. Media listeners clean up on unmount.
  const isHoverDevice = useSyncExternalStore(subscribeToHover, getHoverSnapshot, getServerSnapshot);
  const canDisplace = useSyncExternalStore(subscribeToCapabilities, getDisplacementSnapshot, getServerSnapshot);

  const specularX = useSpring(0, SPRING);
  const specularY = useSpring(0, SPRING);
  const sweepX = useSpring(0, SPRING);
  const rimX = useSpring(0, SPRING);
  const rimY = useSpring(0, SPRING);
  const liftY = useSpring(0, SPRING);
  const liftScale = useSpring(1, SPRING);
  const tracksPointer = interactive && isHoverDevice && allowsMotion;

  useEffect(() => {
    if (!tracksPointer) {
      for (const value of [specularX, specularY, sweepX, rimX, rimY]) value.jump(0);
      liftY.jump(0);
      liftScale.jump(1);
    }
  }, [tracksPointer, rimX, rimY, specularX, specularY, sweepX, liftY, liftScale]);

  const handlePointerEnter = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return;
    liftY.set(-hoverLift);
    liftScale.set(HOVER_SCALE);
  }, [hoverLift, liftY, liftScale]);

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (event.pointerType === "touch") return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      // Also resume when reduced motion is turned off while already hovered.
      handlePointerEnter(event);
      const pointerX = event.clientX - rect.left;
      const pointerY = event.clientY - rect.top;
      specularX.set(pointerX - rect.width * SPECULAR_BASE_X);
      specularY.set(pointerY - rect.height * SPECULAR_BASE_Y);
      sweepX.set(pointerX - rect.width / 2);
      rimX.set((pointerX / rect.width - 0.5) * RIM_SHIFT);
      rimY.set((pointerY / rect.height - 0.5) * RIM_SHIFT);
    },
    [handlePointerEnter, rimX, rimY, specularX, specularY, sweepX],
  );

  const handlePointerLeave = useCallback(() => {
    for (const value of [specularX, specularY, sweepX, rimX, rimY]) value.set(0);
    liftY.set(0);
    liftScale.set(1);
  }, [rimX, rimY, specularX, specularY, sweepX, liftY, liftScale]);

  const bodyFilters = `blur(${blur}px) saturate(160%) brightness(1.02)`;
  const rimBlur = Math.max(1, Math.round(blur * RIM_BLUR_RATIO));
  const rimFilters = `blur(${rimBlur}px) saturate(172%) brightness(1.07)`;
  const displaces = refraction > 0 && canDisplace;
  const rimBackdrop = displaces ? `url(#${filterId}) ${rimFilters}` : rimFilters;
  const contentPadding = Math.max(CONTENT_PADDING_MIN, rimWidth + CONTENT_PADDING_GAP);

  return (
    <motion.div
      data-glass-card
      data-glass-motion={allowsMotion ? "on" : "off"}
      className={cn("relative overflow-hidden", className)}
      onPointerCancel={tracksPointer ? handlePointerLeave : undefined}
      onPointerEnter={tracksPointer ? handlePointerEnter : undefined}
      onPointerLeave={tracksPointer ? handlePointerLeave : undefined}
      onPointerMove={tracksPointer ? handlePointerMove : undefined}
      style={{ borderRadius: radius, boxShadow: shadow ? DROP_SHADOW : undefined, y: liftY, scale: liftScale }}
    >
      {displaces ? (
        <svg aria-hidden="true" className="pointer-events-none absolute h-0 w-0" focusable="false">
          <title>Refractive glass edge</title>
          <defs>
            <filter id={filterId}>
              <feTurbulence baseFrequency="0.016 0.024" numOctaves={2} result="noise" seed={7} type="fractalNoise" />
              <feGaussianBlur in="noise" result="soft" stdDeviation={1.4} />
              <feDisplacementMap in="SourceGraphic" in2="soft" scale={refraction} xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </defs>
        </svg>
      ) : null}

      {/* Frosted body, inset so the rim samples the raw backdrop. */}
      <div
        aria-hidden="true"
        data-glass-layer="body"
        className="pointer-events-none absolute"
        style={{
          backdropFilter: bodyFilters,
          backgroundColor: tint,
          borderRadius: Math.max(radius - rimWidth, INNER_RADIUS_MIN),
          boxShadow: BODY_EDGE,
          inset: rimWidth,
          WebkitBackdropFilter: bodyFilters,
        }}
      />

      <div
        aria-hidden="true"
        data-glass-layer="rim"
        className="pointer-events-none absolute inset-0 rounded-[inherit]"
        style={{ ...ringMask(rimWidth), backdropFilter: rimBackdrop, WebkitBackdropFilter: rimBackdrop }}
      />

      {/* Isolate the light so blending never leaks past the pane. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 isolate overflow-hidden rounded-[inherit]">
        <motion.div
          data-glass-layer="chromatic-rim"
          className="absolute inset-0 rounded-[inherit]"
          style={{ ...ringMask(rimWidth), backgroundImage: `var(--glass-rim-gradient, ${CHROMATIC_RIM})`, mixBlendMode: "plus-lighter", x: rimX, y: rimY }}
        />

        {specular ? (
          <motion.div
            data-glass-layer="specular"
            className="absolute"
            style={{
              backgroundImage: `var(--glass-specular-gradient, ${SPECULAR_GRADIENT})`,
              height: SPECULAR_SIZE,
              left: `${SPECULAR_BASE_X * 100}%`,
              marginLeft: -SPECULAR_SIZE / 2,
              marginTop: -SPECULAR_SIZE / 2,
              mixBlendMode: "plus-lighter",
              top: `${SPECULAR_BASE_Y * 100}%`,
              width: SPECULAR_SIZE,
              willChange: tracksPointer ? "transform" : undefined,
              x: specularX,
              y: specularY,
            }}
          />
        ) : null}

        {specular ? (
          <motion.div
            data-glass-layer="sweep"
            className="absolute top-0"
            style={{
              backgroundImage: `var(--glass-sweep-gradient, ${SWEEP_GRADIENT})`,
              height: rimWidth + 2,
              left: `${50 - SWEEP_WIDTH / 2}%`,
              maskImage: SWEEP_MASK,
              mixBlendMode: "plus-lighter",
              WebkitMaskImage: SWEEP_MASK,
              width: `${SWEEP_WIDTH}%`,
              willChange: tracksPointer ? "transform" : undefined,
              x: sweepX,
            }}
          />
        ) : null}

        <div className="absolute inset-0 rounded-[inherit]" style={{ backgroundImage: BOTTOM_SHADE }} />
      </div>

      {border ? (
        <div
          aria-hidden="true"
          data-glass-layer="border"
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          style={{ boxShadow: INNER_RING }}
        />
      ) : null}

      <div data-glass-content className="relative" style={{ padding: contentPadding }}>
        {children}
      </div>
    </motion.div>
  );
}
