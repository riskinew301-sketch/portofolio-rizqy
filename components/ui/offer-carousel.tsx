"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, ArrowRight, Tag } from "lucide-react";
import { cn } from "@/lib/utils";
import { uiContent } from "@/data/content";
import { useHydrated } from "@/lib/use-hydrated";
import type { OfferCardProps, OfferCarouselProps } from "@/types";
export type { Offer } from "@/types";

// Define the type for a single offer/project card item
// Individual card — styled to match zinc/neon dark portfolio palette
const OfferCard = React.forwardRef<HTMLAnchorElement, OfferCardProps>(
  ({ offer }, ref) => (
    <motion.a
      ref={ref}
      href={offer.href}
      className="relative flex flex-col flex-shrink-0 w-[min(100%,20rem)] overflow-hidden group snap-start rounded-3xl border border-zinc-800 bg-zinc-900 p-4 sm:p-5 hover:border-neon focus-visible:border-neon transition-colors duration-300"
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
    >
      {/* Background Image — top half */}
      <div
        className={cn(
          "relative w-full aspect-[16/10] overflow-hidden rounded-2xl",
          offer.imageContain ? "bg-white" : "bg-zinc-800"
        )}
      >
        {offer.imageSrc ? (
          <img
            src={offer.imageSrc}
            alt={offer.imageAlt}
            loading="lazy"
            width={640}
            height={400}
            className={cn(
              "touch-color absolute inset-0 w-full h-full transition-transform duration-500 group-hover:scale-110 filter grayscale group-hover:grayscale-0 group-focus-visible:grayscale-0",
              offer.imageContain ? "object-contain p-5" : "object-cover"
            )}
          />
        ) : (
          /* Fallback: neon dot-grid pattern */
          <div className="absolute inset-0 bg-grainy bg-zinc-900 flex items-center justify-center">
            <span className="font-mono text-xs text-zinc-600 uppercase tracking-widest">
              {offer.tag}
            </span>
          </div>
        )}
        {/* Scanline overlay for analog feel (omit on white contain backdrop) */}
        {!offer.imageContain && (
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-zinc-900/60 pointer-events-none" />
        )}
      </div>

      {/* Card Content — bottom half */}
      <div className="min-w-0 flex-1 pt-4 flex flex-col justify-between gap-5">
        <div className="space-y-1.5">
          {/* Tag */}
          <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-neon">
            <Tag className="w-3 h-3" />
            <span>{offer.tag}</span>
          </div>
          {/* Title */}
          <h3 className="font-mono text-base font-bold text-zinc-100 leading-snug group-hover:text-neon transition-colors line-clamp-2">
            {offer.title}
          </h3>
          {/* Description */}
          <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
            {offer.description}
          </p>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-zinc-800">
           <div className="flex min-w-0 items-center gap-2">
            {offer.brandLogoSrc ? (
              <img
                src={offer.brandLogoSrc}
                alt={`${offer.brandName} logo`}
                className="w-7 h-7 object-contain bg-zinc-800 p-1"
              />
            ) : (
              <span className="w-7 h-7 flex items-center justify-center bg-zinc-800 border border-zinc-700">
                <Tag className="w-3 h-3 text-neon" />
              </span>
            )}
            <div className="min-w-0">
              <p className="text-[11px] font-mono font-semibold text-zinc-200">
                {offer.brandName}
              </p>
              {offer.promoCode && (
                <p className="text-[10px] font-mono text-zinc-500">
                  {offer.promoCode}
                </p>
              )}
            </div>
          </div>

          {/* Arrow button */}
          <div className="w-7 h-7 shrink-0 border border-zinc-700 flex items-center justify-center text-zinc-400 transition-all duration-300 group-hover:border-neon group-hover:text-neon group-hover:rotate-[-45deg]">
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>
    </motion.a>
  )
);
OfferCard.displayName = "OfferCard";

// Props for the OfferCarousel component
// Main carousel with scroll buttons
const OfferCarousel = React.forwardRef<HTMLDivElement, OfferCarouselProps>(
  ({ offers, className }, ref) => {
    const scrollContainerRef = React.useRef<HTMLDivElement>(null);
    const hydrated = useHydrated();
    const [position, setPosition] = React.useState({ index: 0, start: true, end: false });

    React.useEffect(() => {
      const container = scrollContainerRef.current;
      if (!container) return;
      let frame = 0;
      const update = () => {
        const max = container.scrollWidth - container.clientWidth;
        const cards = Array.from(container.children) as HTMLElement[];
        const index = cards.reduce((nearest, card, i) =>
          Math.abs(card.offsetLeft - container.scrollLeft) < Math.abs(cards[nearest].offsetLeft - container.scrollLeft) ? i : nearest, 0);
        setPosition({ index: max > 2 && container.scrollLeft >= max - 2 ? Math.max(0, offers.length - 1) : index,
          start: container.scrollLeft <= 2, end: container.scrollLeft >= max - 2 });
      };
      const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(update); };
      const observer = new ResizeObserver(schedule);
      observer.observe(container);
      container.addEventListener("scroll", schedule, { passive: true });
      schedule();
      return () => {
        cancelAnimationFrame(frame);
        observer.disconnect();
        container.removeEventListener("scroll", schedule);
      };
    }, [offers.length]);

    const scroll = (direction: "left" | "right") => {
      if (scrollContainerRef.current) {
        const { current } = scrollContainerRef;
        const scrollAmount = current.clientWidth * 0.75;
        current.scrollBy({
          left: direction === "left" ? -scrollAmount : scrollAmount,
          behavior: "smooth",
        });
      }
    };

    return (
      <div
        ref={ref}
        className={cn("relative min-w-0 w-full space-y-4", className)}
        role="region"
        aria-roledescription="carousel"
        aria-label={uiContent.carousel.label}
      >
        {/* Scrollable Container */}
        <div
          ref={scrollContainerRef}
          tabIndex={0}
          aria-label={uiContent.carousel.hint}
          onKeyDown={(event) => {
            if (event.target !== event.currentTarget) return;
            if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
              event.preventDefault();
              scroll(event.key === "ArrowLeft" ? "left" : "right");
            }
          }}
          className="relative flex items-stretch gap-4 sm:gap-5 overflow-x-auto overscroll-x-contain pt-2 pb-1 px-1 scrollbar-hide snap-x snap-mandatory"
        >
          {offers.map((offer) => (
            <OfferCard key={offer.id} offer={offer} />
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-[11px] text-zinc-400">{uiContent.carousel.hint}</p>
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-zinc-400" aria-live="polite" aria-atomic="true">
              {offers.length ? position.index + 1 : 0} / {offers.length}
            </span>
            <button type="button" disabled={!hydrated || position.start} onClick={() => scroll("left")} aria-label={uiContent.carousel.previous}
              className="flex size-11 items-center justify-center border border-zinc-700 bg-zinc-900 text-zinc-200 transition-colors hover:border-neon hover:text-neon disabled:cursor-not-allowed disabled:opacity-30">
              <ChevronLeft className="size-5" />
            </button>
            <button type="button" disabled={!hydrated || position.end} onClick={() => scroll("right")} aria-label={uiContent.carousel.next}
              className="flex size-11 items-center justify-center border border-zinc-700 bg-zinc-900 text-zinc-200 transition-colors hover:border-neon hover:text-neon disabled:cursor-not-allowed disabled:opacity-30">
              <ChevronRight className="size-5" />
            </button>
          </div>
        </div>
      </div>
    );
  }
);
OfferCarousel.displayName = "OfferCarousel";

export { OfferCarousel, OfferCard };
