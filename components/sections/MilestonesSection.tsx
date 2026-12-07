"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Globe,
  ShieldCheck,
  ExternalLink,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Award,
  Users,
  Cpu,
  Server,
} from "lucide-react";
import { siteContent } from "@/data/content";
import { CertificateAccordion } from "@/components/ui/certificate-accordion";

const MemoizedCertificateAccordion = React.memo(CertificateAccordion);

const getMilestoneIcon = (id: string) => {
  switch (id) {
    case "gsa-2026":
      return <Award className="w-5 h-5" />;
    case "himaka-2026":
      return <Users className="w-5 h-5" />;
    case "aslab-umby":
      return <Cpu className="w-5 h-5" />;
    case "rsud-wonosari":
      return <Server className="w-5 h-5" />;
    default:
      return <Globe className="w-5 h-5" />;
  }
};

export const MilestonesSection: React.FC = () => {
  const milestones = siteContent.milestones;
  const milestonesCarouselRef = React.useRef<HTMLDivElement>(null);
  const [hoveredMilestoneId, setHoveredMilestoneId] = React.useState<string | null>(null);
  const [pressedMilestoneId, setPressedMilestoneId] = React.useState<string | null>(null);
  const [focusedMilestoneId, setFocusedMilestoneId] = React.useState<string | null>(null);
  const activeMilestoneId = pressedMilestoneId ?? hoveredMilestoneId ?? focusedMilestoneId;
  const [carouselPosition, setCarouselPosition] = React.useState({
    start: true,
    end: false,
  });

  const updateCarouselPosition = React.useCallback(() => {
    const container = milestonesCarouselRef.current;
    if (!container) return;

    const maxScroll = container.scrollWidth - container.clientWidth;
    setCarouselPosition({
      start: container.scrollLeft <= 2,
      end: maxScroll <= 2 || container.scrollLeft >= maxScroll - 2,
    });
  }, []);

  React.useEffect(() => {
    const container = milestonesCarouselRef.current;
    if (!container) return;

    let frame = 0;
    const handleScroll = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(updateCarouselPosition);
    };
    const resizeObserver = new ResizeObserver(updateCarouselPosition);

    resizeObserver.observe(container);
    container.addEventListener("scroll", handleScroll, { passive: true });
    updateCarouselPosition();

    return () => {
      window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      container.removeEventListener("scroll", handleScroll);
    };
  }, [updateCarouselPosition]);

  const scrollMilestones = (direction: "left" | "right") => {
    const container = milestonesCarouselRef.current;
    if (!container) return;

    const scrollAmount = container.clientWidth * 0.75;
    container.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };

  return (
    <section className="w-full border-b border-zinc-800 bg-zinc-950 py-14 sm:py-20 lg:py-24 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-16 max-lg:space-y-8">
        <div>
          <h2 className="font-mono text-3xl sm:text-4xl max-sm:text-2xl font-bold text-zinc-100">
            Milestones & Verified Credentials
          </h2>
        </div>

        <div
          className="space-y-4"
          role="region"
          aria-roledescription="carousel"
          aria-label="Milestone credentials"
        >
          <div
            ref={milestonesCarouselRef}
            tabIndex={0}
            aria-label="Scroll milestone credentials"
            onKeyDown={(event) => {
              if (event.target !== event.currentTarget) return;
              if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                event.preventDefault();
                scrollMilestones(event.key === "ArrowLeft" ? "left" : "right");
              }
            }}
            className="relative flex items-stretch gap-4 sm:gap-5 overflow-x-auto overscroll-x-contain pt-2 pb-1 px-1 scroll-px-1 scrollbar-hide snap-x snap-mandatory"
          >
            {milestones.map((milestone) => {
              const actionHref = milestone.credentialUrl ?? milestone.imageUrl;
              const actionLabel = `${milestone.credentialUrl ? "Buka sertifikat" : "Lihat foto"}: ${milestone.title} (tab baru)`;

              return (
                <motion.div
                  key={milestone.id}
                  className="group relative flex h-auto shrink-0 snap-start flex-col justify-between milestone-card transition-colors duration-300"
                  tabIndex={-1}
                  data-active={activeMilestoneId === milestone.id || undefined}
                  onHoverStart={() => {
                    setFocusedMilestoneId(null);
                    setHoveredMilestoneId(milestone.id);
                  }}
                  onHoverEnd={() => {
                    setHoveredMilestoneId((current) => current === milestone.id ? null : current);
                  }}
                  onTapStart={(event) => {
                    if ("pointerType" in event && event.pointerType !== "mouse") {
                      setHoveredMilestoneId(null);
                    }
                    setFocusedMilestoneId(null);
                    setPressedMilestoneId(milestone.id);
                  }}
                  onTap={() => {
                    setPressedMilestoneId((current) => current === milestone.id ? null : current);
                  }}
                  onTapCancel={() => {
                    setPressedMilestoneId((current) => current === milestone.id ? null : current);
                  }}
                  onFocusCapture={(event) => {
                    if (event.target.matches(":focus-visible")) {
                      setHoveredMilestoneId(null);
                      setFocusedMilestoneId(milestone.id);
                    }
                  }}
                  onBlurCapture={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) {
                      setFocusedMilestoneId((current) => current === milestone.id ? null : current);
                    }
                  }}
                  initial={false}
                  animate={{ y: focusedMilestoneId === milestone.id && activeMilestoneId === milestone.id ? -6 : 0 }}
                  whileHover={{ y: focusedMilestoneId && focusedMilestoneId !== milestone.id ? 0 : -6 }}
                  whileTap={{ y: -6 }}
                  transition={{ type: "spring", stiffness: 300, damping: 22 }}
                >
                  <div className="milestone-card-media">
                    <div className="milestone-card-visual">
                      {milestone.imageUrl ? (
                        <>
                          <Image
                            src={milestone.imageUrl}
                            alt={milestone.imageAlt ?? `Foto ${milestone.title}`}
                            fill
                            sizes="(max-width: 639px) 320px, (max-width: 1023px) 352px, 368px"
                            className="touch-color pointer-events-none object-cover milestone-card-image transition-transform duration-500 filter grayscale"
                            style={{ objectPosition: milestone.imagePosition ?? "center" }}
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent to-zinc-900/60"
                          />
                        </>
                      ) : (
                        <>
                          <div className="milestone-card-placeholder-mark" aria-hidden="true">
                            {getMilestoneIcon(milestone.id)}
                          </div>
                          <span>IMAGE PLACEHOLDER</span>
                        </>
                      )}
                      <span className="milestone-card-year">{milestone.year}</span>
                    </div>
                    <div className="milestone-card-notch">
                      {actionHref ? (
                        <a
                          href={actionHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={actionLabel}
                          title={actionLabel}
                          className="milestone-card-notch-icon transition-all duration-300"
                        >
                          <ArrowRight aria-hidden="true" className="h-4 w-4" />
                        </a>
                      ) : (
                        <span aria-hidden="true" className="milestone-card-notch-icon transition-all duration-300">
                          <ArrowRight className="h-4 w-4" />
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="relative z-10">
                    <div className="mb-3">
                      <span className="font-mono text-xs font-bold uppercase tracking-widest text-neon">
                        {milestone.highlight}
                      </span>
                    </div>

                    <div className="min-w-0">
                      {milestone.credentialUrl ? (
                        <a
                          href={milestone.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 group/link"
                        >
                          <h3 className="milestone-card-title font-mono text-xl font-bold text-zinc-100 transition-colors">
                            {milestone.title}
                          </h3>
                          <ExternalLink className="w-4 h-4 shrink-0 text-zinc-500 group-hover/link:text-neon transition-colors" />
                        </a>
                      ) : (
                        <h3 className="milestone-card-title font-mono text-xl font-bold text-zinc-100 transition-colors">
                          {milestone.title}
                        </h3>
                      )}
                      <p className="font-mono text-xs text-zinc-400">
                        {milestone.organization}
                      </p>
                    </div>

                    <p className="text-sm text-zinc-300 leading-relaxed mt-4">
                      {milestone.description}
                    </p>
                  </div>

                  {milestone.badge && (
                    <div className="mt-6 flex flex-wrap gap-2">
                      {milestone.badge.split("·").map((badge, badgeIndex) => {
                        const badgeLabel = badge.trim();

                        return milestone.credentialUrl ? (
                          <a
                            key={`${milestone.id}-badge-${badgeIndex}`}
                            href={milestone.credentialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="milestone-card-tag"
                            title="Lihat credential"
                          >
                            {badgeLabel}
                            {badgeIndex === 0 && <ExternalLink className="h-3 w-3" />}
                          </a>
                        ) : (
                          <span
                            key={`${milestone.id}-badge-${badgeIndex}`}
                            className="milestone-card-tag"
                          >
                            {badgeLabel}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-[11px] text-zinc-400">
              Geser kartu atau gunakan tombol panah untuk melihat milestone lainnya.
            </p>
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-zinc-500">
                {milestones.length} credentials
              </span>
              <button
                type="button"
                disabled={carouselPosition.start}
                onClick={() => scrollMilestones("left")}
                aria-label="Previous milestone"
                className="flex size-11 items-center justify-center rounded-full bg-zinc-900 text-zinc-200 transition-colors hover:bg-zinc-800 hover:text-neon disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                disabled={carouselPosition.end}
                onClick={() => scrollMilestones("right")}
                aria-label="Next milestone"
                className="flex size-11 items-center justify-center rounded-full bg-zinc-900 text-zinc-200 transition-colors hover:bg-zinc-800 hover:text-neon disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronRight className="size-5" />
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-6 pt-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h3 className="font-mono text-xl font-bold text-zinc-100">
                Professional Certifications
              </h3>
              <p className="text-sm text-zinc-400 mt-1">
                Expandable credential archive spanning networking infrastructure, software engineering, and AI education.
              </p>
            </div>
            <div className="hidden shrink-0 items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-mono text-zinc-400 sm:flex">
              <ShieldCheck className="w-4 h-4 text-neon" />
              <span>{siteContent.certifications.length} Verified Records</span>
            </div>
          </div>

          <MemoizedCertificateAccordion />
        </div>
      </div>
    </section>
  );
};
