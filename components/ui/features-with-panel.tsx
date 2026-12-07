"use client";

import * as React from "react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import styles from "./features-with-panel.module.css";

export interface FeatureItem {
  id: string;
  title: string;
  description?: string;
  content: React.ReactNode;
}

interface FeaturesWithPanelProps {
  items: readonly FeatureItem[];
  heading?: string;
  label?: string;
  disabled?: boolean;
  className?: string;
}

const PANEL_TRANSITION = { duration: 0.35, ease: [0.4, 0, 0.2, 1] as const };

function FeatureContent({ content }: { content: React.ReactNode }) {
  return typeof content === "string" ? (
    <p className="p-6 text-sm leading-relaxed text-muted-foreground">{content}</p>
  ) : <>{content}</>;
}

function PanelContent({ item, reducedMotion }: { item: FeatureItem; reducedMotion: boolean }) {
  const isPresent = useIsPresent();

  return (
    <motion.div
      data-feature-content={item.id}
      inert={!isPresent}
      aria-hidden={!isPresent}
      initial={{ opacity: 0, y: reducedMotion ? 0 : 12, scale: reducedMotion ? 1 : 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: reducedMotion ? 0 : -8, scale: reducedMotion ? 1 : 0.98 }}
      transition={reducedMotion ? { duration: 0 } : PANEL_TRANSITION}
      className="absolute inset-0 min-w-0 w-full"
    >
      <FeatureContent content={item.content} />
    </motion.div>
  );
}

// Adapted from the user-supplied ScrollX UI Features With Panel (MIT).
// Data/ReactNode slots replace demo assets; semantic buttons add keyboard access.
export default function FeaturesWithPanel({
  items,
  heading = "Features.",
  label = "Features",
  disabled = false,
  className,
}: FeaturesWithPanelProps) {
  const [selectedId, setSelectedId] = React.useState(items[0]?.id);
  const activeItem = items.find((item) => item.id === selectedId) ?? items[0];
  const activeIndex = items.findIndex((item) => item.id === activeItem?.id);
  const reducedMotion = useReducedMotion() !== false;
  const baseId = React.useId();
  const triggerRefs = React.useRef(new Map<string, HTMLButtonElement>());
  const pendingScrollRef = React.useRef<string | null>(null);
  const scrollFrameRef = React.useRef<number | null>(null);
  const desktopPanelId = `${baseId}-desktop-panel`;
  const triggerId = (index: number) => `${baseId}-trigger-${index}`;

  React.useEffect(() => () => {
    if (scrollFrameRef.current !== null) cancelAnimationFrame(scrollFrameRef.current);
  }, []);

  function selectItem(item: FeatureItem) {
    if (item.id !== activeItem?.id) {
      pendingScrollRef.current = window.matchMedia("(min-width: 1024px)").matches ? null : item.id;
    }
    setSelectedId(item.id);
  }

  function settleMobileSelection(id: string) {
    if (pendingScrollRef.current !== id) return;
    if (scrollFrameRef.current !== null) cancelAnimationFrame(scrollFrameRef.current);
    scrollFrameRef.current = requestAnimationFrame(() => {
      scrollFrameRef.current = null;
      if (pendingScrollRef.current !== id) return;
      pendingScrollRef.current = null;
      if (window.matchMedia("(min-width: 1024px)").matches) return;
      // Collapsing an earlier panel can move the selected heading above the
      // viewport. Correct only user-initiated selection, after layout settles.
      const trigger = triggerRefs.current.get(id);
      const modal = document.querySelector(":modal");
      if (!trigger?.isConnected || trigger.getAttribute("aria-expanded") !== "true") return;
      if (modal && !modal.contains(trigger)) return;
      if (document.activeElement?.matches('input, textarea, [contenteditable="true"]')) return;
      trigger.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
    });
  }

  function navigateList(event: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    let next: number;
    switch (event.key) {
      case "ArrowDown": next = (index + 1) % items.length; break;
      case "ArrowUp": next = (index - 1 + items.length) % items.length; break;
      case "Home": next = 0; break;
      case "End": next = items.length - 1; break;
      default: return;
    }
    event.preventDefault();
    triggerRefs.current.get(items[next].id)?.focus();
  }

  if (!activeItem) return null;

  return (
    <section data-features-with-panel aria-label={label} className={cn("relative w-full min-w-0", className)}>
      <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start lg:gap-12">
        <div className="min-w-0">
          <h2 className="mb-6 font-mono text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:mb-8 lg:text-4xl">{heading}</h2>
          <ul aria-label={label} className="flex min-w-0 flex-col gap-3">
            {items.map((item, index) => {
              const selected = item.id === activeItem.id;
              const mobilePanelId = `${baseId}-mobile-panel-${index}`;

              return (
                <li key={item.id} data-feature-item={item.id} className="min-w-0">
                  <button
                    ref={(element) => {
                      if (element) triggerRefs.current.set(item.id, element);
                      else triggerRefs.current.delete(item.id);
                    }}
                    id={triggerId(index)}
                    type="button"
                    data-feature-trigger={item.id}
                    disabled={disabled}
                    aria-label={item.title}
                    aria-expanded={selected}
                    aria-controls={`${mobilePanelId} ${desktopPanelId}`}
                    onClick={() => selectItem(item)}
                    onKeyDown={(event) => navigateList(event, index)}
                    className={cn(
                      "flex min-h-20 w-full min-w-0 scroll-mt-24 items-start gap-3 rounded-2xl border px-4 py-4 text-left transition-colors duration-200 sm:gap-4 sm:p-5 motion-reduce:transition-none",
                      selected
                        ? "border-neon/60 bg-neon/5 text-foreground"
                        : "border-transparent text-muted-foreground hover:border-zinc-800 hover:bg-zinc-900/50 hover:text-foreground",
                    )}
                  >
                    <span aria-hidden="true" className={cn(
                      "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold transition-colors duration-200 motion-reduce:transition-none",
                      selected ? "bg-neon text-zinc-950" : "bg-muted text-muted-foreground",
                    )}>
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 space-y-2">
                      {item.description && <span className={cn("block font-mono text-[10px] uppercase tracking-widest", selected ? "text-neon" : "text-zinc-500")}>{item.description}</span>}
                      <span className="block font-mono text-base font-semibold leading-relaxed sm:text-lg">{item.title}</span>
                    </span>
                  </button>

                  <div
                    id={mobilePanelId}
                    role="region"
                    aria-labelledby={triggerId(index)}
                    aria-hidden={!selected}
                    inert={!selected}
                    data-feature-mobile-panel={item.id}
                    className="lg:hidden"
                  >
                    <AnimatePresence initial={false}>
                      {selected && (
                        <motion.div
                          key={item.id}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={reducedMotion ? { duration: 0 } : PANEL_TRANSITION}
                          onAnimationComplete={() => settleMobileSelection(item.id)}
                          className="overflow-hidden"
                        >
                          <Card className="mt-3 overflow-hidden rounded-3xl border-zinc-800 p-0 shadow-none">
                            <div data-feature-content={item.id}>
                              <FeatureContent content={item.content} />
                            </div>
                          </Card>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div
          id={desktopPanelId}
          role="region"
          aria-labelledby={triggerId(activeIndex)}
          data-feature-desktop-panel
          className={styles.desktopPanel}
        >
          <Card data-feature-frame className="relative overflow-hidden rounded-3xl border-zinc-800 p-0 shadow-none">
            {/* Match the demo's stable frame without a media aspect ratio that
                could crop text. Hidden, inert summaries size it to the tallest
                item at the current width, including font/zoom changes. */}
            <div data-feature-size-layer aria-hidden="true" inert className="pointer-events-none invisible grid min-w-0 select-none">
              {items.map((item) => (
                <div key={item.id} data-feature-size-content={item.id} className="col-start-1 row-start-1 min-w-0">
                  <FeatureContent content={item.content} />
                </div>
              ))}
            </div>
            <AnimatePresence initial={false} mode="wait">
              <PanelContent key={activeItem.id} item={activeItem} reducedMotion={reducedMotion} />
            </AnimatePresence>
          </Card>
        </div>
      </div>
    </section>
  );
}
