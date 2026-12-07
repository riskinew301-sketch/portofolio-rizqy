"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Search } from "lucide-react";
import type { JournalArticle } from "@/types";
import { filterJournalArticles } from "@/lib/journal";
import { useHydrated } from "@/lib/use-hydrated";
import { PixelHeadline } from "@/components/ui/pixel-headline";
import { JournalDocumentCard } from "./JournalDocumentCard";

export function JournalArchive({ articles }: { articles: JournalArticle[] }) {
  const hydrated = useHydrated();
  const archiveRef = useRef<HTMLDivElement>(null);
  const [category, setCategory] = useState("Semua");
  const [query, setQuery] = useState("");
  const categories = ["Semua", ...new Set(articles.map((article) => article.category))];
  const filteredArticles = filterJournalArticles(articles, category, query);
  const hasFilters = Boolean(query) || category !== "Semua";
  const resetFilters = () => {
    setQuery("");
    setCategory("Semua");
  };

  useEffect(() => {
    const archive = archiveRef.current;
    if (!archive) return;

    let idleTimer: ReturnType<typeof setTimeout> | undefined;
    const handleScroll = () => {
      if (archive.dataset.journalScrolling !== "true") {
        archive.dataset.journalScrolling = "true";
      }

      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        archive.removeAttribute("data-journal-scrolling");
        idleTimer = undefined;
      }, 180);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (idleTimer) clearTimeout(idleTimer);
      archive.removeAttribute("data-journal-scrolling");
    };
  }, []);

  return (
    <div ref={archiveRef} className="w-full min-h-screen border-b border-zinc-800 bg-zinc-950 px-4 py-14 text-zinc-100 sm:px-6 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl space-y-8 sm:space-y-10 lg:space-y-12">
        <header className="space-y-4 border-b border-zinc-800 pb-6 sm:pb-8">
          <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-neon">
            <span aria-hidden="true" className="size-2 rounded-full bg-neon" />
            Journal <span className="text-zinc-600">/</span> {String(articles.length).padStart(2, "0")} catatan
          </p>
          <PixelHeadline
            text="Catatan & Eksplorasi"
            accentAfter="&"
            mutedClassName="text-zinc-600"
            className="font-mono text-4xl sm:text-5xl md:text-6xl font-black text-zinc-100 tracking-tight leading-tight"
          />
          <p className="max-w-3xl text-base leading-relaxed text-zinc-400 sm:text-lg">Karya individu tentang gagasan produk, rancangan riset, dan simulasi jaringan. Ringkasan singkat dengan akses langsung ke dokumen sumber.</p>
        </header>

        <section aria-label="Pencarian dan filter catatan" className="space-y-3">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-6">
            <div className="w-full space-y-2 lg:max-w-sm">
              <label htmlFor="journal-search" className="font-mono text-xs text-zinc-300">Cari catatan</label>
              <div className="relative">
                <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
                <input
                  id="journal-search"
                  type="search"
                  value={query}
                  disabled={!hydrated}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Cari topik, judul, atau teknologi..."
                  aria-controls="journal-results"
                  autoComplete="off"
                  className="min-h-12 w-full min-w-0 rounded-xl border border-zinc-700 bg-zinc-900/50 py-3 pl-11 pr-4 text-base text-zinc-100 placeholder:text-zinc-500 focus:border-neon"
                />
              </div>
            </div>
            <div role="group" aria-label="Filter kategori catatan" className="flex flex-wrap items-center gap-2">
              {categories.map((item) => {
                const count = item === "Semua" ? articles.length : articles.filter((article) => article.category === item).length;
                const selected = item === category;
                return (
                  <button
                    key={item}
                    type="button"
                    disabled={!hydrated}
                    onClick={() => setCategory(item)}
                    aria-pressed={selected}
                    aria-controls="journal-results"
                    className={`inline-flex min-h-11 max-w-full items-center gap-2 rounded-full border px-3 py-2.5 text-left font-mono text-xs transition-colors sm:px-3.5 ${
                      selected
                        ? "border-neon bg-neon/10 font-bold text-neon"
                        : "border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:border-zinc-700 hover:text-zinc-100"
                    }`}
                  >
                    <span>{item}</span>
                    <span className={`rounded-full border px-1.5 py-0.5 text-[10px] ${selected ? "border-neon/40" : "border-zinc-800 text-zinc-500"}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex min-h-11 flex-wrap items-center justify-between gap-3">
            <p role="status" className="font-mono text-xs text-zinc-400">{filteredArticles.length} / {articles.length} catatan ditampilkan</p>
            {hasFilters && (
              <button type="button" onClick={resetFilters} className="min-h-11 font-mono text-xs text-neon underline underline-offset-4">
                Reset pencarian &amp; filter
              </button>
            )}
          </div>
        </section>

        <div id="journal-results">
          {filteredArticles.length ? (
            <section aria-label="Daftar dokumen" className="space-y-4">
              {filteredArticles.map((article) => (
                <JournalDocumentCard key={article.slug} article={article} />
              ))}
            </section>
          ) : (
            <div className="rounded-3xl border border-dashed border-zinc-700 bg-zinc-900/40 px-5 py-12 text-center">
              <BookOpen aria-hidden="true" className="mx-auto mb-3 size-6 text-zinc-500" />
              <p className="text-zinc-300">Belum ada catatan yang cocok.</p>
              <p className="mt-2 text-sm text-zinc-400">Coba kata kunci lain atau tampilkan semua kategori.</p>
              <button type="button" onClick={resetFilters} className="mt-4 min-h-11 rounded-lg px-4 font-mono text-sm text-neon underline underline-offset-4">Reset pencarian &amp; filter</button>
            </div>
          )}
        </div>

        <aside className="flex flex-col items-start justify-between gap-5 rounded-3xl border border-zinc-800 bg-zinc-900/40 p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="space-y-1.5">
            <p className="font-mono text-sm font-semibold text-zinc-200">Punya sudut pandang lain?</p>
            <p className="max-w-xl text-sm leading-relaxed text-zinc-400">Catatan ini terbuka untuk diskusi, masukan teknis, dan ide kolaborasi.</p>
          </div>
          <Link href="/contact" className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-neon px-5 py-3 font-mono text-xs font-bold text-zinc-950 transition-colors hover:bg-neon/80">
            Mari berdiskusi
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </aside>
      </div>

    </div>
  );
}
