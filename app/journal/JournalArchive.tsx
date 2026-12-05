"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Award, BookOpen, Clock, Search } from "lucide-react";
import type { JournalArticle } from "@/types";
import { filterJournalArticles, getJournalReadTime } from "@/lib/journal";
import { useHydrated } from "@/lib/use-hydrated";
import { JournalReader } from "./JournalReader";
import { JournalVisual } from "./JournalVisual";
import styles from "./journal.module.css";

export function JournalArchive({ articles, author }: { articles: JournalArticle[]; author: string }) {
  const hydrated = useHydrated();
  const [category, setCategory] = useState("Semua");
  const [query, setQuery] = useState("");
  const [activeArticle, setActiveArticle] = useState<JournalArticle | null>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const closeReader = useCallback(() => setActiveArticle(null), []);
  const categories = ["Semua", ...new Set(articles.map((article) => article.category))];
  const filteredArticles = filterJournalArticles(articles, category, query);
  const hasFilters = Boolean(query) || category !== "Semua";
  const resetFilters = () => {
    setQuery("");
    setCategory("Semua");
  };

  return (
    <div className="w-full min-h-screen border-b border-zinc-800 bg-zinc-950 px-4 py-14 text-zinc-100 sm:px-6 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl space-y-8 sm:space-y-10 lg:space-y-12">
        <header className="space-y-4 border-b border-zinc-800 pb-6 sm:pb-8">
          <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-neon">
            <span aria-hidden="true" className="size-2 rounded-full bg-neon" />
            Journal <span className="text-zinc-600">/</span> {String(articles.length).padStart(2, "0")} catatan
          </p>
          <h1 className="font-mono text-4xl font-black tracking-tight sm:text-5xl md:text-6xl">Catatan <span className="text-zinc-600">&amp;</span> <span className="text-neon">Eksplorasi</span></h1>
          <p className="max-w-3xl text-base leading-relaxed text-zinc-300 sm:text-lg">Catatan tentang membangun produk, mengeksplorasi teknologi, dan merumuskan ide penelitian.</p>
          <p className="max-w-3xl text-sm leading-relaxed text-zinc-400">Berangkat dari paper dan studi individu. Setiap tulisan menyertakan konteks serta status pengerjaannya.</p>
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

        <div id="journal-results" className="grid grid-cols-1 gap-5 md:grid-cols-2 sm:gap-8">
          {filteredArticles.map((article) => {
            const featured = Boolean(article.achievement);
            return (
              <article
                key={article.slug}
                data-journal-slug={article.slug}
                aria-labelledby={`article-title-${article.slug}`}
                className={`${styles.card} flex h-full min-w-0 flex-col rounded-3xl border border-zinc-800 bg-zinc-900 p-4 sm:p-6 ${featured ? "md:col-span-2 md:grid md:grid-cols-2 md:items-center md:gap-7 lg:gap-10" : ""}`}
              >
                <div className={featured ? "md:order-2" : ""}>
                  <JournalVisual kind={article.visual} />
                </div>
                <div className={`flex min-w-0 flex-1 flex-col pt-5 ${featured ? "md:order-1 md:py-1" : ""}`}>
                  <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[11px]">
                    <span className="font-semibold uppercase tracking-widest text-neon">{article.category}</span>
                    <span className="inline-flex items-center gap-1.5 text-zinc-400">
                      <Clock aria-hidden="true" className="size-3.5" />
                      {getJournalReadTime(article)}
                    </span>
                  </div>
                  <h2 id={`article-title-${article.slug}`} className={`${styles.title} font-mono text-xl font-bold leading-snug tracking-tight text-zinc-100 ${featured ? "lg:text-3xl" : "sm:text-2xl"}`}>
                    <button
                      type="button"
                      disabled={!hydrated}
                      aria-haspopup="dialog"
                      onClick={(event) => {
                        openerRef.current = event.currentTarget;
                        setActiveArticle(article);
                      }}
                      className={`${styles.openButton} text-left disabled:cursor-wait`}
                    >
                      {article.title}
                    </button>
                  </h2>
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-zinc-400 sm:text-base">{article.excerpt}</p>
                  {article.achievement && (
                    <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-neon/20 bg-neon/5 p-3">
                      <Award aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-neon" />
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-neon sm:text-sm">{article.achievement.title}</p>
                        <p className="text-xs leading-relaxed text-zinc-400">{article.achievement.description}</p>
                      </div>
                    </div>
                  )}
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {article.tags.map((tag) => (
                      <span key={tag} className="rounded-full border border-zinc-700/70 bg-zinc-950/60 px-2.5 py-1 font-mono text-[10px] text-zinc-300">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="mt-auto pt-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 pt-3">
                      <span className="font-mono text-[11px] text-zinc-400">{article.status}</span>
                      <span aria-hidden="true" className="inline-flex min-h-11 items-center gap-1.5 font-mono text-xs font-semibold text-neon">
                        Baca catatan
                        <ArrowUpRight className={`${styles.arrow} size-4 shrink-0`} />
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
          {!filteredArticles.length && (
            <div className="col-span-full rounded-3xl border border-dashed border-zinc-700 bg-zinc-900/40 px-5 py-12 text-center">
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

      <JournalReader article={activeArticle} author={author} returnFocusRef={openerRef} onDismiss={closeReader} />
    </div>
  );
}
