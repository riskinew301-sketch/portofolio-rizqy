"use client";

import React from "react";
import Link from "next/link";
import { siteContent } from "@/data/content";
import { OfferCarousel, type Offer } from "@/components/ui/offer-carousel";
import { getProjectCover } from "@/lib/project-cover";

const offers: Offer[] = siteContent.projects.map((project) => ({
  id: project.slug,
  imageSrc: getProjectCover(project).src,
  imageAlt: project.tagline,
  imageContain: getProjectCover(project).contain,
  tag: project.category,
  title: project.title,
  description: project.tagline,
  brandName: project.techStack[0] ?? "Next.js",
  promoCode: project.techStack.slice(1, 3).join(" · "),
  href: `/projects/${project.slug}`,
}));

export const FeaturedProjectsSection: React.FC = () => {
  return (
    <section className="w-full border-b border-zinc-800 bg-zinc-950 py-14 sm:py-20 lg:py-24 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-12 max-lg:space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 max-sm:gap-3">
          <div>
            <h2 className="font-mono text-3xl sm:text-4xl max-sm:text-2xl font-bold text-zinc-100">
              Featured Case Studies
            </h2>
          </div>

          <Link
            href="/projects"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-neon hover:underline max-lg:min-h-11"
          >
            <span>View Complete Archive →</span>
          </Link>
        </div>

        <OfferCarousel offers={offers} />
      </div>
    </section>
  );
};
