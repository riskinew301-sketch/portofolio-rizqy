"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type PointerEvent,
  type ReactNode,
} from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import "./orbit-card-utils/orbit-card.css";

export type OrbitPerson = {
  id: string;
  name: string;
  role: string;
  color: string;
  href?: string;
};

const DOTS = [
  { duration: 4.2, delay: 0, size: 5 },
  { duration: 3.55, delay: -0.9, size: 4 },
  { duration: 4.85, delay: -1.8, size: 6 },
  { duration: 3.9, delay: -2.6, size: 4.5 },
  { duration: 5.1, delay: -3.4, size: 5.5 },
  { duration: 3.7, delay: -1.35, size: 4 },
  { duration: 4.45, delay: -2.15, size: 5 },
] as const;

export interface OrbitCardProps extends HTMLAttributes<HTMLElement> {
  person: OrbitPerson;
  decorative?: boolean;
  trailing?: ReactNode;
  /** Run the orbit without hover; the default matches the supplied profile card. */
  animate?: boolean;
  /** Explicit local choice; otherwise follow the device's reduced motion. */
  motionEnabled?: boolean;
}

/** Seven small CSS motion-path dots; no backdrop filters or scroll listeners. */
export function OrbitCard({
  person,
  decorative = false,
  trailing,
  animate = false,
  motionEnabled,
  children,
  className,
  style,
  tabIndex,
  ...props
}: OrbitCardProps) {
  const reduced = usePrefersReducedMotion();
  const allowsMotion = motionEnabled ?? !reduced;

  return (
    <article
      {...props}
      tabIndex={decorative ? undefined : tabIndex ?? (children || person.href ? undefined : 0)}
      aria-hidden={decorative || undefined}
      inert={decorative || undefined}
      data-orbit-card
      data-orbit-motion={allowsMotion ? "on" : "off"}
      data-orbit-mode={animate ? "auto" : "hover"}
      className={cn("orbit-card group relative flex h-[6.5rem] w-[18rem] max-w-full shrink-0 flex-col justify-center rounded-[10px] border border-[#33312e] bg-[#121110] px-5 py-4 font-sans outline-none", className)}
      style={{ "--orbit-color": person.color, ...style } as CSSProperties}
    >
      {DOTS.map((dot, index) => (
        <span
          key={index}
          aria-hidden="true"
          className="orbit-card__dot"
          style={{
            width: dot.size,
            height: dot.size,
            animationDuration: `${dot.duration}s`,
            animationDelay: `${dot.delay}s`,
          }}
        />
      ))}
      {children ?? (
        <>
          <p className="flex items-center gap-1.5 text-[0.9875rem] font-medium tracking-[-0.015em] text-[#f4f3f1]">
            <span className="min-w-0 truncate">
              {person.href ? <a href={person.href}>{person.name}</a> : person.name}
            </span>
            {trailing}
          </p>
          <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm leading-snug text-[#c2c0b8]">{person.role}</p>
        </>
      )}
    </article>
  );
}

const SPEED_DESKTOP = 30;
const SPEED_MOBILE = 22;
const STEP_MS = 480;
const SWIPE_ARM_PX = 10;

const wrapModulo = (value: number, loop: number) =>
  loop < 8 ? 0 : ((value % loop) + loop) % loop;
const easeStep = (t: number) => 1 - (1 - t) ** 3;

function PersonSet({ people, hidden }: { people: OrbitPerson[]; hidden?: boolean }) {
  return (
    <ul
      className="flex shrink-0 items-stretch gap-4 pr-4 sm:gap-5 sm:pr-5"
      aria-hidden={hidden || undefined}
      inert={hidden || undefined}
    >
      {people.map((person) => (
        <li key={person.id}>
          <OrbitCard person={person} decorative={hidden} />
        </li>
      ))}
    </ul>
  );
}

function Pager({ label, onClick, dir }: { label: string; onClick: () => void; dir: -1 | 1 }) {
  const Icon = dir === -1 ? ArrowLeft : ArrowRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn("absolute bottom-0 z-[4] inline-flex size-11 items-center justify-center rounded-md border border-[#33312e] bg-[#121110] text-[#f4f3f1] transition-colors duration-200 hover:border-[#45423d] hover:bg-[#181716] sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2", dir === -1 ? "left-[calc(50%-3rem)] sm:left-3" : "right-[calc(50%-3rem)] sm:right-3")}
    >
      <Icon aria-hidden="true" className="size-4" />
    </button>
  );
}

/** Optional profile marquee. Journal uses standalone cards, not this RAF loop. */
export function OrbitMarquee({ people, label = "People" }: { people: OrbitPerson[]; label?: string }) {
  const reduced = usePrefersReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const offset = useRef(0);
  const loopWidth = useRef(0);
  const stride = useRef(304);
  const speed = useRef(SPEED_DESKTOP);
  const hoverPause = useRef(false);
  const visible = useRef(true);
  const lastTs = useRef(0);
  const stepAnim = useRef<{ from: number; to: number; start: number } | null>(null);
  const pointer = useRef<{ id: number; x: number; y: number; dragging: boolean } | null>(null);
  const skipClick = useRef(false);
  const [repeats, setRepeats] = useState(1);

  const apply = useCallback(() => {
    if (trackRef.current) trackRef.current.style.transform = `translate3d(${-offset.current}px, 0, 0)`;
  }, []);

  const step = useCallback((direction: -1 | 1) => {
    const loop = loopWidth.current;
    if (loop < 8 || stride.current < 8) return;
    let from = wrapModulo(offset.current, loop);
    let to = from + direction * stride.current;
    if (to < 0) {
      from += loop;
      to += loop;
    }
    offset.current = from;
    apply();
    stepAnim.current = { from, to, start: performance.now() };
  }, [apply]);

  useLayoutEffect(() => {
    if (reduced || !people.length) return;
    const wrap = wrapRef.current;
    const firstSet = wrap?.querySelector<HTMLElement>("[data-marquee-set]");
    if (!wrap || !firstSet) return;
    let measureFrame = 0;
    const measure = () => {
      const item = firstSet.querySelector<HTMLElement>("li");
      const next = item?.nextElementSibling as HTMLElement | null;
      if (item) {
        stride.current = next
          ? next.getBoundingClientRect().left - item.getBoundingClientRect().left
          : item.getBoundingClientRect().width + parseFloat(getComputedStyle(item.parentElement!).columnGap);
      }
      const oneSet = firstSet.scrollWidth / Math.max(repeats, 1);
      if (oneSet < 8) return;
      const copies = Math.max(1, Math.ceil(wrap.getBoundingClientRect().width / oneSet));
      speed.current = window.innerWidth < 640 ? SPEED_MOBILE : SPEED_DESKTOP;
      if (copies !== repeats) return setRepeats(copies);
      loopWidth.current = firstSet.scrollWidth;
      offset.current = wrapModulo(offset.current, loopWidth.current);
      apply();
    };
    const scheduleMeasure = () => {
      cancelAnimationFrame(measureFrame);
      measureFrame = requestAnimationFrame(measure);
    };
    scheduleMeasure();
    const observer = new ResizeObserver(scheduleMeasure);
    observer.observe(wrap);
    observer.observe(firstSet);
    return () => {
      cancelAnimationFrame(measureFrame);
      observer.disconnect();
    };
  }, [apply, reduced, repeats, people]);

  useEffect(() => {
    if (reduced || !people.length) return;
    const observer = new IntersectionObserver(([entry]) => { visible.current = entry.isIntersecting; });
    if (wrapRef.current) observer.observe(wrapRef.current);
    let frame = 0;
    lastTs.current = 0;
    const tick = (now: number) => {
      const anim = stepAnim.current;
      if (anim) {
        const t = Math.min(1, (now - anim.start) / STEP_MS);
        offset.current = anim.from + (anim.to - anim.from) * easeStep(t);
        apply();
        if (t >= 1) {
          offset.current = wrapModulo(anim.to, loopWidth.current);
          apply();
          stepAnim.current = null;
          lastTs.current = now;
        }
      } else if (!hoverPause.current && !pointer.current && visible.current) {
        if (lastTs.current) {
          offset.current = wrapModulo(offset.current + speed.current * Math.min(32, now - lastTs.current) / 1000, loopWidth.current);
          apply();
        }
        lastTs.current = now;
      } else {
        lastTs.current = now;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      stepAnim.current = null;
      pointer.current = null;
      hoverPause.current = false;
    };
  }, [apply, reduced, people.length]);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    skipClick.current = false;
    if (event.button !== 0 || (event.target as HTMLElement).closest("a, button")) return;
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY, dragging: false };
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const current = pointer.current;
    if (!current || current.id !== event.pointerId) return;
    const dx = Math.abs(event.clientX - current.x);
    const dy = Math.abs(event.clientY - current.y);
    if (!current.dragging && dx > SWIPE_ARM_PX && dx > dy) {
      current.dragging = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
  };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const current = pointer.current;
    if (!current || current.id !== event.pointerId) return;
    pointer.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    if (!current.dragging) return;
    skipClick.current = true;
    const dx = event.clientX - current.x;
    const threshold = stride.current * 0.45;
    if (dx <= -threshold) step(1);
    else if (dx >= threshold) step(-1);
  };

  if (reduced || !people.length) {
    return (
      <ul aria-label={label} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 [&_.orbit-card]:w-full">
        {people.map((person) => <li key={person.id}><OrbitCard person={person} /></li>)}
      </ul>
    );
  }

  const extra = Math.max(repeats - 1, 0);
  return (
    <div
      role="region"
      aria-label={label}
      className="relative pb-16 sm:pb-0"
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        step(event.key === "ArrowLeft" ? -1 : 1);
      }}
    >
      <Pager label="Previous" dir={-1} onClick={() => step(-1)} />
      <div
        ref={wrapRef}
        data-orbit-marquee
        className="overflow-hidden py-1 [touch-action:pan-y]"
        style={{ maskImage: "linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)", WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => { pointer.current = null; }}
        onClickCapture={(event) => {
          if (!skipClick.current) return;
          event.preventDefault();
          event.stopPropagation();
          skipClick.current = false;
        }}
        onMouseOver={(event) => {
          if ((event.target as HTMLElement).closest(".orbit-card")) hoverPause.current = true;
        }}
        onMouseOut={(event) => {
          const next = event.relatedTarget;
          if (!(next instanceof HTMLElement) || !event.currentTarget.contains(next) || !next.closest(".orbit-card")) hoverPause.current = false;
        }}
        onFocusCapture={(event) => {
          hoverPause.current = true;
          stepAnim.current = null;
          const card = (event.target as HTMLElement).closest<HTMLElement>(".orbit-card");
          if (!card || !trackRef.current) return;
          offset.current = wrapModulo(card.getBoundingClientRect().left - trackRef.current.getBoundingClientRect().left, loopWidth.current);
          event.currentTarget.scrollLeft = 0;
          apply();
        }}
        onBlur={(event) => {
          if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) hoverPause.current = false;
        }}
      >
        <div ref={trackRef} data-orbit-track className="flex w-max items-center will-change-transform">
          <div data-marquee-set="" className="flex items-center">
            <PersonSet people={people} />
            {Array.from({ length: extra }, (_, index) => <PersonSet key={`pad-${index}`} people={people} hidden />)}
          </div>
          <div className="flex items-center" aria-hidden="true" inert>
            {Array.from({ length: repeats }, (_, index) => <PersonSet key={`loop-${index}`} people={people} hidden />)}
          </div>
        </div>
      </div>
      <Pager label="Next" dir={1} onClick={() => step(1)} />
    </div>
  );
}

export default OrbitCard;
