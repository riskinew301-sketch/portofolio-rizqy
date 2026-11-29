"use client";

import React, { useState } from "react";
import { siteContent, uiContent } from "@/data/content";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { Search, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useHydrated } from "@/lib/use-hydrated";

export default function ProjectsPage() {
  const hydrated = useHydrated();
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [query, setQuery] = useState("");

  const allProjects = siteContent.projects;
  const categories = [
    "ALL",
    ...Array.from(new Set(allProjects.map((p) => p.category))),
  ];

  const filteredProjects = allProjects.filter((project) => {
    const matchesCategory = selectedCategory === "ALL" || project.category === selectedCategory;
    const searchable = [project.title, project.description, project.category, ...project.techStack].join(" ").toLocaleLowerCase("id");
    return matchesCategory && searchable.includes(query.trim().toLocaleLowerCase("id"));
  });
  const resetFilters = () => { setQuery(""); setSelectedCategory("ALL"); };

  return (
    <div className="w-full min-h-screen py-12 sm:py-16 lg:py-24 px-4 sm:px-6 bg-zinc-950 border-b border-zinc-800">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* ── Page Header ── */}
        <div className="space-y-6 border-b border-zinc-800 pb-10">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-neon">
              <span className="w-2 h-2 bg-neon" />
              <span>SOFTWARE ARCHIVE</span>
            </div>
          </div>

          <div className="space-y-4">
            <h1 className="font-mono text-4xl sm:text-5xl md:text-6xl font-black text-zinc-100 tracking-tight">
              Projects <span className="text-zinc-600">&amp;</span> Case Studies
            </h1>
            <p className="max-w-3xl text-base sm:text-lg text-zinc-300 font-sans leading-relaxed">
              Koleksi proyek rekayasa perangkat lunak terpilih—dari fondasi infrastruktur jaringan (SMK TKJ, RSUD Wonosari &amp; Asisten Praktikum UMBY) hingga pengembangan platform web SaaS UMKM, portal pariwisata, media edukasi interaktif, dan aplikasi sosial kolaboratif.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-zinc-500">
            <ShieldCheck className="w-4 h-4 text-neon" />
            <span>VERIFIED ARCHIVES // FULLSTACK &amp; ARCHITECTURAL EXPLORATION</span>
          </div>
        </div>

        {/* ── Category Filter Tabs ── */}
        <div className="space-y-5">
          <div className="max-w-xl space-y-2">
            <label htmlFor="project-search" className="font-mono text-xs text-zinc-300">{uiContent.projects.search}</label>
            <div className="relative">
              <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
              <input id="project-search" type="search" value={query} disabled={!hydrated} onChange={(event) => setQuery(event.target.value)}
                placeholder={uiContent.projects.placeholder} aria-controls="project-results" autoComplete="off"
                className="w-full min-w-0 border border-zinc-700 bg-zinc-900/50 py-3 pl-11 pr-4 text-base text-zinc-100 placeholder:text-zinc-500 focus:border-neon" />
            </div>
          </div>
        <div role="group" aria-label={uiContent.projects.filters} className="flex flex-wrap items-center gap-2">
          {categories.map((category) => {
            const count =
              category === "ALL"
                ? allProjects.length
                : allProjects.filter((p) => p.category === category).length;
            const isSelected = selectedCategory === category;

            return (
              <button
                key={category}
                type="button"
                disabled={!hydrated}
                onClick={() => setSelectedCategory(category)}
                aria-pressed={isSelected}
                aria-controls="project-results"
                className={`max-w-full min-h-11 px-3 sm:px-4 py-2.5 text-left font-mono text-xs uppercase tracking-wider transition-colors sharp-card border flex items-center gap-2 ${
                  isSelected
                    ? "border-neon bg-neon/10 text-neon font-bold shadow-[0_0_15px_rgba(0,255,0,0.15)]"
                    : "border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:border-zinc-700 hover:text-zinc-100"
                }`}
              >
                <span>{category}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 border ${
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
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p role="status" className="font-mono text-xs text-zinc-400">{filteredProjects.length} / {allProjects.length} {uiContent.projects.count}</p>
            {(query || selectedCategory !== "ALL") && (
              <button type="button" onClick={resetFilters} className="min-h-11 font-mono text-xs text-neon underline underline-offset-4">{uiContent.projects.reset}</button>
            )}
          </div>
        </div>

        {/* ── Projects Gallery Grid (CSS Grid) ── */}
        <div id="project-results" className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
          {!filteredProjects.length && (
            <div className="col-span-full border border-dashed border-zinc-700 px-5 py-12 text-center">
              <p className="text-zinc-300">{uiContent.projects.empty}</p>
              <button type="button" onClick={resetFilters} className="mt-4 min-h-11 px-4 font-mono text-sm text-neon underline underline-offset-4">{uiContent.projects.reset}</button>
            </div>
          )}
        </div>

        {/* ── Bottom Info Banner ── */}
        <div className="p-6 border border-zinc-800 bg-zinc-900/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-mono text-xs text-zinc-400">
          <div>
            <span className="text-zinc-200 font-bold">NEED A CUSTOM WEB SOLUTION?</span>
            <p className="text-zinc-500 mt-0.5">
              Siap berkolaborasi dalam pembangunan antarmuka atau arsitektur web berskala besar.
            </p>
          </div>
          <Link
            href="/contact"
            className="px-5 py-2.5 bg-neon text-zinc-950 font-bold uppercase tracking-widest hover:bg-neon/80 transition-colors sharp-card text-center shrink-0"
          >
            Start a Conversation →
          </Link>
        </div>
      </div>
    </div>
  );
}
