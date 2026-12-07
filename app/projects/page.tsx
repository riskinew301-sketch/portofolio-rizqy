"use client";

import React, { useState } from "react";
import { siteContent, uiContent } from "@/data/content";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { PixelHeadline } from "@/components/ui/pixel-headline";
import { ArrowUpRight, Search } from "lucide-react";
import Link from "next/link";
import { useHydrated } from "@/lib/use-hydrated";

const getCategoryGroup = (category: string) => category.split(" / ")[0];

const categoryLabels: Record<string, string> = {
  ALL: "Semua",
  "Client Project": "Client",
  "Group Project": "Team",
};

export default function ProjectsPage() {
  const hydrated = useHydrated();
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [query, setQuery] = useState("");

  const allProjects = siteContent.projects;
  const categories = [
    "ALL",
    ...Array.from(new Set(allProjects.map((project) => getCategoryGroup(project.category)))),
  ];

  const filteredProjects = allProjects.filter((project) => {
    const matchesCategory = selectedCategory === "ALL" || getCategoryGroup(project.category) === selectedCategory;
    const searchable = [project.title, project.description, project.category, ...project.techStack].join(" ").toLocaleLowerCase("id");
    return matchesCategory && searchable.includes(query.trim().toLocaleLowerCase("id"));
  });
  const resetFilters = () => {
    setQuery("");
    setSelectedCategory("ALL");
  };

  return (
    <div className="w-full min-h-screen py-14 sm:py-20 lg:py-24 px-4 sm:px-6 bg-zinc-950 border-b border-zinc-800">
      <div className="max-w-6xl mx-auto space-y-8 sm:space-y-10 lg:space-y-12">
        {/* ── Page Header ── */}
        <header className="space-y-4 border-b border-zinc-800 pb-6 sm:pb-8">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-neon">
            <span aria-hidden="true" className="size-2 rounded-full bg-neon" />
            <span>SOFTWARE ARCHIVE</span>
          </div>

          <div className="space-y-4">
            <PixelHeadline
              text="Projects & Case Studies"
              accentAfter="&"
              mutedClassName="text-zinc-600"
              className="font-mono text-4xl sm:text-5xl md:text-6xl font-black text-zinc-100 tracking-tight leading-tight"
            />
            <p className="max-w-3xl text-base sm:text-lg text-zinc-300 font-sans leading-relaxed">
              Pilihan proyek web, SaaS, dan aplikasi kolaboratif—dari kebutuhan pengguna hingga implementasi.
            </p>
          </div>
        </header>

        {/* ── Category Filter Tabs ── */}
        <section aria-label="Pencarian dan filter proyek" className="space-y-3">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-6">
            <div className="w-full space-y-2 lg:max-w-sm xl:max-w-md">
              <label htmlFor="project-search" className="font-mono text-xs text-zinc-300">{uiContent.projects.search}</label>
              <div className="relative">
                <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
                <input
                  id="project-search"
                  type="search"
                  value={query}
                  disabled={!hydrated}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={uiContent.projects.placeholder}
                  aria-controls="project-results"
                  autoComplete="off"
                  className="w-full min-w-0 rounded-xl border border-zinc-700 bg-zinc-900/50 py-3 pl-11 pr-4 text-base text-zinc-100 placeholder:text-zinc-500 transition-colors focus:border-neon"
                />
              </div>
            </div>
            <div role="group" aria-label={uiContent.projects.filters} className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {categories.map((category) => {
                const count = category === "ALL"
                  ? allProjects.length
                  : allProjects.filter((project) => getCategoryGroup(project.category) === category).length;
                const isSelected = selectedCategory === category;

                return (
                  <button
                    key={category}
                    type="button"
                    disabled={!hydrated}
                    onClick={() => setSelectedCategory(category)}
                    aria-pressed={isSelected}
                    aria-controls="project-results"
                    className={`max-w-full min-h-11 rounded-full px-2.5 sm:px-3.5 py-2.5 text-left font-mono text-xs transition-colors border flex items-center gap-2 ${
                      isSelected
                        ? "border-neon bg-neon/10 text-neon font-bold"
                        : "border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:border-zinc-700 hover:text-zinc-100"
                    }`}
                  >
                    <span>{categoryLabels[category] ?? category}</span>
                    <span
                      className={`rounded-full text-[10px] px-1.5 py-0.5 border ${
                        isSelected
                          ? "border-neon/50 bg-neon/10 text-neon"
                          : "border-zinc-800 bg-zinc-950 text-zinc-500"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex min-h-11 flex-wrap items-center justify-between gap-3">
            <p role="status" className="font-mono text-xs text-zinc-400">{filteredProjects.length} / {allProjects.length} {uiContent.projects.count}</p>
            {(query || selectedCategory !== "ALL") && (
              <button type="button" onClick={resetFilters} className="min-h-11 font-mono text-xs text-neon underline underline-offset-4">{uiContent.projects.reset}</button>
            )}
          </div>
        </section>

        {/* ── Projects Gallery Grid (CSS Grid) ── */}
        <div id="project-results" className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
          {!filteredProjects.length && (
            <div className="col-span-full rounded-3xl border border-dashed border-zinc-700 bg-zinc-900/40 px-5 py-12 text-center">
              <p className="text-zinc-300">{uiContent.projects.empty}</p>
              <button type="button" onClick={resetFilters} className="mt-4 min-h-11 px-4 font-mono text-sm text-neon underline underline-offset-4">{uiContent.projects.reset}</button>
            </div>
          )}
        </div>

        {/* ── Bottom Info Banner ── */}
        <div className="rounded-3xl p-5 sm:p-6 border border-zinc-800 bg-zinc-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-5 font-mono text-xs text-zinc-400">
          <div>
            <span className="text-zinc-200 font-bold">NEED A CUSTOM WEB SOLUTION?</span>
            <p className="text-zinc-500 mt-0.5">
              Siap berkolaborasi dalam pembangunan antarmuka atau arsitektur web berskala besar.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-3 bg-neon text-zinc-950 font-bold uppercase tracking-widest hover:bg-neon/80 transition-colors text-center shrink-0"
          >
            Start a Conversation
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
