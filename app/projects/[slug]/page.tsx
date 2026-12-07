import React from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Users,
  Code,
  Layers,
} from "lucide-react";
import { GithubIcon } from "@/components/ui/BrandIcons";
import { siteContent } from "@/data/content";
import { parseCaseStudySections, type CaseStudyBlock } from "@/lib/case-study";
import { getProjectCover } from "@/lib/project-cover";

interface ProjectDetailProps {
  params: Promise<{
    slug: string;
  }>;
}

function InlineText({ text }: { text: string }) {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((part, index) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return <code key={index} className="rounded-md border border-zinc-700/60 bg-zinc-950/70 px-1 py-0.5 font-mono text-[0.85em] text-zinc-200">{part.slice(1, -1)}</code>;
    }
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={index} className="font-semibold text-zinc-100">{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

function StoryBlock({ block }: { block: CaseStudyBlock }) {
  if (block.type === "paragraph") {
    return <p className="whitespace-pre-line"><InlineText text={block.text} /></p>;
  }

  const items = block.items.map((item, index) => (
    <li key={index} className="pl-1"><InlineText text={item} /></li>
  ));

  return block.type === "ordered-list" ? (
    <ol start={block.start} className="list-decimal space-y-4 pl-5 marker:font-mono marker:text-neon">{items}</ol>
  ) : (
    <ul className="list-disc space-y-4 pl-5 marker:text-neon">{items}</ul>
  );
}

export async function generateStaticParams() {
  return siteContent.projects.map((project) => ({
    slug: project.slug,
  }));
}

export default async function ProjectDetailPage({ params }: ProjectDetailProps) {
  const resolvedParams = await params;
  const currentIndex = siteContent.projects.findIndex(
    (p) => p.slug === resolvedParams.slug
  );

  if (currentIndex === -1) {
    notFound();
  }

  const project = siteContent.projects[currentIndex];
  const prevProject =
    currentIndex > 0 ? siteContent.projects[currentIndex - 1] : null;
  const nextProject =
    currentIndex < siteContent.projects.length - 1
      ? siteContent.projects[currentIndex + 1]
      : null;
  const cover = getProjectCover(project);
  const sections = parseCaseStudySections(project.fullDescription);
  const collaborators = project.collaborators ?? [];

  return (
    <article data-case-study={project.slug} className="w-full min-h-screen border-b border-zinc-800 bg-zinc-950 px-4 py-14 text-zinc-100 sm:px-6 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl space-y-8 sm:space-y-10 lg:space-y-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/projects"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/50 px-4 py-3 font-mono text-[10px] uppercase tracking-wider text-zinc-300 transition-colors hover:border-neon hover:text-neon motion-reduce:transition-none sm:text-xs"
          >
            <ArrowLeft aria-hidden="true" className="size-4 shrink-0" />
            <span>Kembali ke Arsip Proyek</span>
          </Link>
          <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 sm:text-xs">
            Case Study / {String(currentIndex + 1).padStart(2, "0")}
          </p>
        </div>

        <header data-case-study-hero="" className="grid min-w-0 items-center gap-6 rounded-3xl border border-zinc-800 bg-zinc-900 p-4 sm:gap-8 sm:p-6 lg:grid-cols-2 lg:p-8 md:max-lg:grid-cols-2 md:max-lg:gap-6">
          <div className="min-w-0 space-y-5 lg:order-first">
            <span className="inline-block max-w-full rounded-full border border-neon/25 bg-neon/10 px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-neon sm:text-xs">
              {project.category}
            </span>
            <div className="space-y-3">
              <h1 className="font-mono text-3xl font-black leading-tight tracking-tight text-zinc-100 sm:text-4xl xl:text-5xl">
                {project.title}
              </h1>
              <p className="max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-base">
                {project.tagline}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 pt-1 sm:gap-3">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-neon px-4 py-3 font-mono text-[11px] font-bold uppercase tracking-wider text-zinc-950 transition-colors hover:bg-neon/80 motion-reduce:transition-none sm:w-auto"
                >
                  <span>Live Website / Demo</span>
                  <ExternalLink aria-hidden="true" className="size-4 shrink-0" />
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-950/50 px-4 py-3 font-mono text-[11px] font-bold uppercase tracking-wider text-zinc-200 transition-colors hover:border-neon hover:text-neon motion-reduce:transition-none sm:w-auto"
                >
                  <span>GitHub Repository</span>
                  <GithubIcon aria-hidden="true" className="size-4 shrink-0" />
                </a>
              )}
            </div>
          </div>
          <div data-case-study-cover="" className={`relative order-first aspect-[16/10] min-w-0 overflow-hidden rounded-2xl lg:order-last md:max-lg:order-last ${cover.contain ? "bg-white" : "bg-zinc-800"}`}>
            <Image
              src={cover.src}
              alt={project.slug === "laba-pintar" ? "Ilustrasi finansial untuk proyek Laba Pintar" : `Cover proyek ${project.title}`}
              fill
              sizes="(min-width: 1200px) 527px, (min-width: 1024px) calc((100vw - 146px) / 2), (min-width: 768px) calc((100vw - 122px) / 2), (min-width: 640px) calc(100vw - 98px), calc(100vw - 66px)"
              loading="eager"
              unoptimized={cover.src.startsWith("https://")}
              className={cover.contain ? "object-contain p-6 sm:p-8" : "object-cover"}
            />
            {!cover.contain && <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950/20 to-transparent" />}
          </div>
        </header>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[auto_1fr] lg:gap-x-8">
          <nav aria-labelledby="case-study-contents" className="min-w-0 rounded-3xl border border-zinc-800 bg-zinc-900/40 p-5 sm:p-6 lg:col-start-2 lg:row-start-1">
            <h2 id="case-study-contents" className="flex items-center gap-2 font-mono text-sm font-bold text-zinc-100">
              <Layers aria-hidden="true" className="size-4 shrink-0 text-neon" />
              Dalam Case Study Ini
            </h2>
            <ol className="mt-4 space-y-1 sm:max-lg:grid sm:max-lg:grid-cols-2 sm:max-lg:gap-x-4 sm:max-lg:space-y-0">
              {sections.map((section, index) => (
                <li key={index}>
                  <a href={`#story-section-${index}`} className="flex min-h-11 items-start gap-3 rounded-xl px-2 py-3 font-mono text-[11px] leading-relaxed text-zinc-400 transition-colors hover:bg-zinc-800/50 hover:text-neon motion-reduce:transition-none">
                    <span aria-hidden="true" className="shrink-0 text-zinc-500">{String(index + 1).padStart(2, "0")}</span>
                    <span>{section.title}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div data-case-study-story="" className="min-w-0 space-y-5 sm:space-y-6 lg:col-start-1 lg:row-start-1 lg:row-span-2">
            {sections.map((section, index) => (
              <section key={index} aria-labelledby={`story-section-${index}`} className="min-w-0 rounded-3xl border border-zinc-800 bg-zinc-900/40 p-5 sm:p-6 lg:p-8">
                <div className="mb-5 flex items-start gap-3">
                  <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full border border-neon/20 bg-neon/5 font-mono text-[10px] text-neon">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h2 id={`story-section-${index}`} className="pt-1 font-mono text-sm font-bold leading-relaxed text-zinc-100 sm:text-base">
                    {section.title}
                  </h2>
                </div>
                <div className="space-y-4 text-sm leading-7 text-zinc-300 sm:text-base sm:leading-8">
                  {section.blocks.map((block, blockIndex) => <StoryBlock key={blockIndex} block={block} />)}
                </div>
              </section>
            ))}
          </div>

          <div className="min-w-0 space-y-5 sm:space-y-6 lg:col-start-2 lg:row-start-2">
            <section aria-labelledby="case-study-tech" data-case-study-tech="" className="rounded-3xl border border-zinc-800 bg-zinc-900/40 p-5 sm:p-6">
              <h2 id="case-study-tech" className="flex items-center gap-2 font-mono text-sm font-bold text-zinc-100">
                <Code aria-hidden="true" className="size-4 shrink-0 text-neon" />
                Teknologi &amp; Framework
              </h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {project.techStack.map((tech) => (
                  <li key={tech} className="max-w-full rounded-xl border border-zinc-800 bg-zinc-950/60 px-3 py-2 font-mono text-[11px] leading-relaxed text-zinc-300">
                    {tech}
                  </li>
                ))}
              </ul>
            </section>

            {collaborators.length > 0 && (
              <section aria-labelledby="case-study-credits" data-case-study-credits="" className="rounded-3xl border border-zinc-800 bg-zinc-900/40 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 id="case-study-credits" className="flex items-center gap-2 font-mono text-sm font-bold text-zinc-100">
                    <Users aria-hidden="true" className="size-4 shrink-0 text-neon" />
                    Tim &amp; Kontribusi
                  </h2>
                  <span className="rounded-full border border-zinc-800 px-2 py-1 font-mono text-[10px] text-zinc-400">{collaborators.length} kontributor</span>
                </div>
                <ul className="mt-5 space-y-4">
                  {collaborators.map((collaborator) => (
                    <li key={collaborator.name} className="min-w-0 space-y-2 border-t border-zinc-800 pt-4 first:border-t-0 first:pt-0">
                      <h3 className="font-mono text-sm font-bold leading-relaxed text-zinc-100">{collaborator.name}</h3>
                      <p className="text-xs leading-relaxed text-zinc-400">{collaborator.role}</p>
                      {collaborator.degree && (
                        <span className="inline-block rounded-full border border-zinc-800 bg-zinc-950/60 px-2 py-1 font-mono text-[10px] text-zinc-400">{collaborator.degree}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>

        <nav aria-label="Navigasi antar proyek" className="grid gap-4 border-t border-zinc-800 pt-8 sm:grid-cols-2 sm:pt-10">
          {prevProject ? (
            <Link
              href={`/projects/${prevProject.slug}`}
              rel="prev"
              className="group min-w-0 rounded-3xl border border-zinc-800 bg-zinc-900/40 p-5 text-left transition-colors hover:border-neon hover:bg-zinc-900/80 motion-reduce:transition-none sm:p-6"
            >
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-zinc-400 group-hover:text-neon sm:text-xs">
                <ArrowLeft aria-hidden="true" className="size-4 shrink-0" />
                <span>Proyek Sebelumnya</span>
              </div>
              <div className="mt-2 font-mono text-base font-bold text-zinc-100 group-hover:text-neon sm:text-lg">
                {prevProject.title}
              </div>
            </Link>
          ) : (
            <div aria-hidden="true" className="hidden sm:block" />
          )}
          {nextProject ? (
            <Link
              href={`/projects/${nextProject.slug}`}
              rel="next"
              className="group min-w-0 rounded-3xl border border-zinc-800 bg-zinc-900/40 p-5 text-right transition-colors hover:border-neon hover:bg-zinc-900/80 motion-reduce:transition-none sm:p-6"
            >
              <div className="flex items-center justify-end gap-2 font-mono text-[10px] uppercase tracking-wider text-zinc-400 group-hover:text-neon sm:text-xs">
                <span>Proyek Selanjutnya</span>
                <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
              </div>
              <div className="mt-2 font-mono text-base font-bold text-zinc-100 group-hover:text-neon sm:text-lg">
                {nextProject.title}
              </div>
            </Link>
          ) : (
            <div aria-hidden="true" className="hidden sm:block" />
          )}
        </nav>
      </div>
    </article>
  );
}
