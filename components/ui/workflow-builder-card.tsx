"use client";

import * as React from "react";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useHydrated } from "@/lib/use-hydrated";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export interface WorkflowBuilderCardProps {
  eyebrow: string;
  title: string;
  titleLabel?: string;
  titleHref?: string;
  description: string;
  tags: readonly string[];
  details: readonly { label: string; value: string }[];
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  detailLabel?: string;
  className?: string;
}

function DetailsContent({ description, tags, details }: Pick<WorkflowBuilderCardProps, "description" | "tags" | "details">) {
  return (
    <div className="space-y-4">
      <p className="text-sm leading-relaxed text-zinc-400">{description}</p>
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => <Badge key={tag} variant="secondary" className="font-mono text-[10px] font-normal">{tag}</Badge>)}
        </div>
      )}
      <dl className="grid gap-4 border-t border-zinc-800 pt-4 sm:grid-cols-2">
        {details.map((detail) => (
          <div key={detail.label} className="min-w-0 space-y-1.5">
            <dt className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">{detail.label}</dt>
            <dd className="font-mono text-sm leading-relaxed text-zinc-200">{detail.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function WorkflowBuilderCard({
  eyebrow, title, titleLabel, titleHref, description, tags, details, icon, actions,
  detailLabel = "Detail", className,
}: WorkflowBuilderCardProps) {
  const [isExpanded, setIsExpanded] = React.useState(false);
  const cardRef = React.useRef<HTMLDivElement>(null);
  const toggleRef = React.useRef<HTMLButtonElement>(null);
  const pointerInside = React.useRef(false);
  const headingId = React.useId();
  const detailsId = React.useId();
  const hydrated = useHydrated();
  const reducedMotion = usePrefersReducedMotion();
  const detailVariants: Variants = {
    hidden: { opacity: 0, height: 0, marginTop: 0 },
    visible: { opacity: 1, height: "auto", marginTop: "1rem" },
  };
  const content = { description, tags, details };

  return (
    <motion.div
      ref={cardRef}
      role="article"
      aria-labelledby={headingId}
      data-workflow-card=""
      data-expanded={isExpanded ? "true" : "false"}
      data-motion={reducedMotion ? "reduced" : "full"}
      onHoverStart={() => { pointerInside.current = true; setIsExpanded(true); }}
      onHoverEnd={() => {
        pointerInside.current = false;
        if (!cardRef.current?.querySelector(":focus-visible")) setIsExpanded(false);
      }}
      onFocusCapture={(event) => {
        if (event.target.matches(":focus-visible")) setIsExpanded(true);
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null) && !pointerInside.current) setIsExpanded(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && isExpanded) {
          event.preventDefault();
          toggleRef.current?.focus({ preventScroll: true });
          setIsExpanded(false);
        }
      }}
      whileHover={reducedMotion ? undefined : { y: -6 }}
      transition={{ duration: reducedMotion ? 0 : 0.3, ease: [0.25, 1, 0.5, 1] }}
      className={cn("group w-full min-w-0", className)}
    >
      <Card className="overflow-hidden rounded-2xl border-zinc-800 bg-zinc-900/60 shadow-sm transition-[border-color,box-shadow] duration-300 group-hover:border-neon/40 group-hover:shadow-xl group-focus-within:border-neon/40 motion-reduce:transition-none">
        <div className="p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <p className="min-w-0 font-mono text-[10px] uppercase tracking-widest text-neon sm:text-xs">{eyebrow}</p>
            {icon && <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-neon/20 bg-neon/10 text-neon">{icon}</span>}
          </div>
          <div className="mt-5 space-y-1.5">
            {titleLabel && <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">{titleLabel}</p>}
            <h2 id={headingId} className="font-mono text-base font-semibold leading-relaxed tracking-tight text-zinc-100 sm:text-xl">
              {titleHref ? <a href={titleHref} className="rounded-sm transition-colors hover:text-neon motion-reduce:transition-none">{title}</a> : title}
            </h2>
          </div>
          <div id={detailsId} aria-hidden={!isExpanded} inert={!isExpanded}>
            <AnimatePresence initial={false}>
              {isExpanded && (
                <motion.div
                  key="details"
                  data-workflow-details=""
                  initial="hidden"
                  animate="visible"
                  exit="hidden"
                  variants={detailVariants}
                  transition={{ duration: reducedMotion ? 0 : 0.3, ease: "easeInOut" }}
                  className="overflow-hidden"
                >
                  <DetailsContent {...content} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
        <noscript><div className="px-5 pb-5 sm:px-6"><DetailsContent {...content} /></div></noscript>
        <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1 border-t border-zinc-800 px-5 py-3 sm:px-6">
          {actions && <div className="min-w-0">{actions}</div>}
          <button
            ref={toggleRef}
            type="button"
            disabled={!hydrated}
            aria-controls={detailsId}
            aria-expanded={isExpanded}
            aria-label={`${isExpanded ? "Tutup" : "Buka"} ${detailLabel.toLocaleLowerCase("id")}`}
            onClick={() => setIsExpanded((expanded) => !expanded)}
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-2 font-mono text-[11px] text-zinc-400 transition-colors hover:bg-zinc-800/60 hover:text-zinc-100 disabled:cursor-not-allowed motion-reduce:transition-none"
          >
            <span>{detailLabel}</span>
            <ChevronDown aria-hidden="true" className={cn("size-4 transition-transform duration-300 motion-reduce:transition-none", isExpanded && "rotate-180")} />
          </button>
        </div>
      </Card>
    </motion.div>
  );
}
