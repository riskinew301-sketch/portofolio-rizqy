"use client";

import { useEffect, useRef, type PointerEvent, type RefObject } from "react";
import Link from "next/link";
import { useLenis } from "lenis/react";
import { ArrowUpRight, Award, BookOpen, Clock, UserRound, X } from "lucide-react";
import type { JournalArticle } from "@/types";
import { getJournalReadTime } from "@/lib/journal";
import styles from "./journal.module.css";

interface JournalReaderProps {
  article: JournalArticle | null;
  author: string;
  returnFocusRef: RefObject<HTMLButtonElement | null>;
  onDismiss: () => void;
}

function isOutsideDialog(event: PointerEvent<HTMLDialogElement>): boolean {
  if (event.target !== event.currentTarget) return false;
  const bounds = event.currentTarget.getBoundingClientRect();
  return event.clientX < bounds.left || event.clientX > bounds.right
    || event.clientY < bounds.top || event.clientY > bounds.bottom;
}

export function JournalReader({ article, author, returnFocusRef, onDismiss }: JournalReaderProps) {
  const readerRef = useRef<HTMLDialogElement>(null);
  const backdropPressRef = useRef(false);
  const lenis = useLenis();

  useEffect(() => {
    const reader = readerRef.current;
    if (!article || !reader) return;

    const opener = returnFocusRef.current;
    const previousOverflow = document.body.style.overflow;
    const wasStopped = lenis?.isStopped ?? false;
    document.body.style.overflow = "hidden";
    lenis?.stop();
    if (!reader.open) reader.showModal();
    reader.querySelector<HTMLButtonElement>("[data-reader-close]")?.focus({
      preventScroll: true,
    });

    return () => {
      if (reader.open) reader.close();
      document.body.style.overflow = previousOverflow;
      if (!wasStopped) lenis?.start();
      opener?.focus({ preventScroll: true });
    };
  }, [article, lenis, returnFocusRef]);

  return (
    <dialog
      ref={readerRef}
      aria-labelledby="journal-reader-title"
      aria-modal="true"
      data-lenis-prevent
      className={styles.reader}
      onClose={(event) => {
        // Ignore a queued close event if the reader has already been reopened.
        if (!event.currentTarget.open) onDismiss();
      }}
      onCancel={(event) => {
        event.preventDefault();
        onDismiss();
      }}
      onPointerDown={(event) => {
        backdropPressRef.current = isOutsideDialog(event);
      }}
      onPointerUp={(event) => {
        if (backdropPressRef.current && isOutsideDialog(event)) onDismiss();
        backdropPressRef.current = false;
      }}
      onPointerCancel={() => {
        backdropPressRef.current = false;
      }}
      onKeyDown={(event) => {
        if (event.key !== "Tab") return;
        const controls = event.currentTarget.querySelectorAll<HTMLElement>(
          'button:not(:disabled), a[href], [tabindex="0"]',
        );
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }}
    >
      {article && (
        <>
          <div className="flex shrink-0 items-center justify-between gap-4 border-b border-zinc-800 px-5 py-3 sm:px-8">
            <p className="flex min-w-0 items-center gap-2 font-mono text-xs uppercase tracking-widest text-neon">
              <BookOpen aria-hidden="true" className="size-4 shrink-0" />
              <span>Journal <span className="text-zinc-600">/</span> {article.category}</span>
            </p>
            <button
              type="button"
              data-reader-close
              aria-label="Tutup pembaca"
              onClick={onDismiss}
              className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-900 text-zinc-300 transition-colors hover:border-neon hover:text-neon"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </div>

          <div
            data-reader-scroll
            data-lenis-prevent
            tabIndex={0}
            aria-label="Isi catatan, dapat digulir"
            className={styles.readerScroll}
          >
            <article data-reader-article={article.slug} className="mx-auto max-w-[76ch] space-y-8 px-5 py-6 sm:space-y-10 sm:px-8 sm:py-8">
              <header className="space-y-5">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-zinc-400">
                  <span className="rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-zinc-200">{article.status}</span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock aria-hidden="true" className="size-3.5" />
                    {getJournalReadTime(article)}
                  </span>
                </div>
                <h2 id="journal-reader-title" className="font-mono text-2xl font-bold leading-snug tracking-tight text-zinc-100 sm:text-4xl">{article.title}</h2>
                <p className="text-base leading-relaxed text-zinc-300 sm:text-lg">{article.excerpt}</p>
                <div className="space-y-1.5 border-t border-zinc-800 pt-4 text-sm text-zinc-400">
                  <p className="flex items-center gap-2 text-zinc-200">
                    <UserRound aria-hidden="true" className="size-4 shrink-0" />
                    {author}
                  </p>
                  <p>{article.contribution}</p>
                </div>
                <aside aria-label="Status tulisan" className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 text-sm leading-relaxed text-zinc-300">
                  {article.statusNote}
                </aside>
                {article.achievement && (
                  <aside aria-label="Pencapaian paper" className="flex gap-3 rounded-2xl border border-neon/25 bg-neon/5 p-4">
                    <Award aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-neon" />
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-neon">{article.achievement.title}</p>
                      <p className="text-sm leading-relaxed text-zinc-300">{article.achievement.description}</p>
                    </div>
                  </aside>
                )}
              </header>

              {article.sections.map((section) => (
                <section key={section.id} aria-labelledby={`reader-${section.id}`} className="space-y-4">
                  <h3 id={`reader-${section.id}`} className="font-mono text-lg font-bold leading-snug text-zinc-100 sm:text-xl">{section.title}</h3>
                  {section.paragraphs.map((paragraph, index) => (
                    <p key={index} className="text-base leading-[1.85] text-zinc-300 sm:text-[17px]">{paragraph}</p>
                  ))}
                  {section.table && (
                    <div
                      tabIndex={0}
                      role="region"
                      aria-label={`${section.table.caption}, geser jika diperlukan`}
                      className={styles.tableScroll}
                    >
                      <table>
                        <caption>{section.table.caption}</caption>
                        <thead>
                          <tr>
                            {section.table.columns.map((column) => (
                              <th key={column} scope="col">{column}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {section.table.rows.map((row, index) => (
                            <tr key={index}>
                              {row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              ))}

              <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-800 pt-6">
                {article.relatedProject && (
                  <Link
                    href={`/projects/${article.relatedProject.slug}`}
                    onClick={onDismiss}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg font-mono text-xs text-neon underline underline-offset-4"
                  >
                    {article.relatedProject.title}
                    <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
                  </Link>
                )}
                <button
                  type="button"
                  onClick={onDismiss}
                  className="ml-auto min-h-11 rounded-xl bg-neon px-5 py-3 font-mono text-xs font-bold text-zinc-950 transition-colors hover:bg-neon/80"
                >
                  Selesai membaca
                </button>
              </footer>
            </article>
          </div>
        </>
      )}
    </dialog>
  );
}
