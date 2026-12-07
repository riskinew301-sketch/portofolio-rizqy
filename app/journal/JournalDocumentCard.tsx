import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { OrbitCard } from "@/components/ui/orbit-card";
import type { JournalArticle } from "@/types";

interface JournalDocumentCardProps {
  article: JournalArticle;
  motionEnabled?: boolean;
}

export function JournalDocumentCard({ article, motionEnabled }: JournalDocumentCardProps) {
  const titleId = `journal-${article.slug}`;

  return (
    <OrbitCard
      person={{ id: article.slug, name: article.title, role: article.excerpt, color: "#00ff00" }}
      data-journal-document={article.slug}
      aria-labelledby={titleId}
      motionEnabled={motionEnabled}
      className="h-auto w-full max-w-none border-zinc-800 bg-zinc-900 p-5 sm:p-6"
    >
      <div className="flex min-w-0 flex-col gap-5 md:flex-row md:items-start md:justify-between md:gap-8">
        <div className="min-w-0 flex-1 space-y-3">
          <header className="space-y-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[11px]">
              <span className="font-semibold uppercase tracking-widest text-neon">{article.category}</span>
              <span className="rounded-full border border-white/20 bg-black/25 px-2.5 py-1 text-zinc-100">{article.status}</span>
            </div>
            <h2 id={titleId} className="font-mono text-xl font-bold leading-snug tracking-tight text-zinc-100 sm:text-2xl">
              {article.title}
            </h2>
          </header>
          <p className="max-w-[72ch] text-sm leading-relaxed text-zinc-200 sm:text-base">{article.excerpt}</p>
          {article.achievement && (
            <p className="max-w-[80ch] border-l-2 border-neon/40 pl-3 text-xs leading-relaxed text-zinc-200 sm:text-sm">
              {article.achievement.description}
            </p>
          )}
          {article.relatedProject && (
            <Link
              href={`/projects/${article.relatedProject.slug}`}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-md font-mono text-xs text-zinc-200 underline underline-offset-4 hover:text-neon"
            >
              {article.relatedProject.title}
              <ArrowUpRight aria-hidden="true" className="size-3.5 shrink-0" />
            </Link>
          )}
        </div>
        <div className="flex shrink-0 flex-col items-start gap-2 md:items-end md:pt-1">
          <a
            href={article.documentUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Buka dokumen: ${article.title} (Google Drive, tab baru)`}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-neon/50 bg-black/40 px-4 py-3 font-mono text-xs font-semibold text-neon transition-colors hover:border-neon hover:bg-black/60 motion-reduce:transition-none"
          >
            Buka dokumen
            <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
          </a>
          <span className="text-xs text-zinc-200">Google Drive · tab baru</span>
        </div>
      </div>
    </OrbitCard>
  );
}
