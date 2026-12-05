"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, ExternalLink, UserRound, Users } from "lucide-react";
import { GithubIcon } from "@/components/ui/BrandIcons";
import type { Project } from "@/types";
import { getProjectCover } from "@/lib/project-cover";
import styles from "./project-card.module.css";

interface ProjectCardProps {
  project: Project;
}

const hoverQuery = "(hover: hover)";
const subscribeToHover = (onChange: () => void) => {
  const media = window.matchMedia(hoverQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};
const getHoverSnapshot = () => window.matchMedia(hoverQuery).matches;
const getServerHoverSnapshot = () => false;

export const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  const supportsHover = React.useSyncExternalStore(subscribeToHover, getHoverSnapshot, getServerHoverSnapshot);
  const caseStudyUrl = `/projects/${project.slug}`;
  const { src: coverImage, contain: containImage } = getProjectCover(project);
  const visibleTech = project.techStack.slice(0, 4);
  const remainingTech = project.techStack.slice(4);
  const collaborators = project.collaborators ?? [];
  const isCollaboration = collaborators.length > 1;
  const headingId = `project-${project.slug}`;
  const clearPressed = (event: React.PointerEvent<HTMLElement>) => {
    delete event.currentTarget.dataset.pressed;
  };

  return (
    <motion.article
      aria-labelledby={headingId}
      tabIndex={-1}
      data-project-slug={project.slug}
      className={`relative flex h-full min-w-0 flex-col rounded-3xl border border-zinc-800 bg-zinc-900 p-4 sm:p-6 ${styles.card}`}
      whileHover={supportsHover ? { y: -6 } : undefined}
      whileTap={{ y: -6 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
      onPointerDown={(event) => { event.currentTarget.dataset.pressed = "true"; }}
      onPointerUp={clearPressed}
      onPointerCancel={clearPressed}
      onPointerLeave={clearPressed}
      onLostPointerCapture={clearPressed}
    >
      <Link href={caseStudyUrl} aria-labelledby={headingId} className="flex min-w-0 flex-1 flex-col rounded-2xl">
        <div data-project-cover="" className={`relative aspect-[16/10] w-full overflow-hidden rounded-2xl ${containImage ? "bg-white" : "bg-zinc-800"}`}>
          <Image
            src={coverImage}
            alt={`Cover proyek ${project.title}`}
            fill
            sizes="(min-width: 1200px) 510px, (min-width: 768px) calc((100vw - 180px) / 2), (min-width: 640px) calc(100vw - 98px), calc(100vw - 66px)"
            unoptimized={coverImage.startsWith("https://")}
            className={`${styles.coverImage} ${containImage ? "object-contain p-5" : "object-cover"}`}
          />
          {!containImage && <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent to-zinc-900/40" />}
        </div>

        <div className="mt-4 space-y-2">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-neon">
            {project.category}
          </p>
          <h2 id={headingId} className={`font-mono text-lg sm:text-xl font-bold leading-snug text-zinc-100 ${styles.title}`}>
            {project.title}
          </h2>
          <p className="line-clamp-2 text-sm leading-relaxed text-zinc-400">
            {project.description}
          </p>
        </div>
      </Link>

      <div className="mt-5">
        {collaborators.length > 0 && (
          <p className="mb-3 flex min-w-0 items-center gap-2 font-mono text-[11px] text-zinc-400">
            {isCollaboration ? <Users aria-hidden="true" className="size-3.5 shrink-0" /> : <UserRound aria-hidden="true" className="size-3.5 shrink-0" />}
            <span className="truncate" title={collaborators.map((member) => `${member.name} (${member.role})`).join("; ")}>
              {isCollaboration ? `Kolaborasi · ${collaborators.length} orang` : collaborators[0].role}
            </span>
          </p>
        )}
        {/* Tech Stack */}
        <div data-project-tech="" className="flex min-h-12 flex-wrap content-start gap-1.5">
          {visibleTech.map((tech) => (
            <span
              key={tech}
              title={tech}
              className="max-w-full truncate rounded-full border border-zinc-700/70 bg-zinc-950/60 px-2.5 py-1 text-[10px] font-mono text-zinc-300"
            >
              {tech}
            </span>
          ))}
          {remainingTech.length > 0 && (
            <span
              title={remainingTech.join(", ")}
              aria-label={`${remainingTech.length} teknologi lainnya: ${remainingTech.join(", ")}`}
              className="rounded-full border border-zinc-800 px-2.5 py-1 text-[10px] font-mono text-zinc-400"
            >
              +{remainingTech.length}
            </span>
          )}
        </div>

        {/* Action Links */}
        <div className="mt-4 pt-3 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-2">
          <Link
            href={caseStudyUrl}
            aria-label={`Lihat case study ${project.title}`}
            className="min-h-11 font-mono text-xs uppercase tracking-wider text-neon hover:underline flex items-center gap-1"
          >
            <span>Lihat Case Study</span>
            <ArrowUpRight aria-hidden="true" className={`size-3.5 ${styles.arrow}`} />
          </Link>

          <div className="flex items-center gap-1">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex size-11 items-center justify-center text-zinc-400 hover:text-neon transition-colors"
                aria-label={`GitHub: ${project.title}`}
                title="GitHub Repository"
              >
                <GithubIcon aria-hidden="true" className="w-4 h-4" />
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex size-11 items-center justify-center text-zinc-400 hover:text-neon transition-colors"
                aria-label={`Live demo: ${project.title}`}
                title="Live Demo"
              >
                <ExternalLink aria-hidden="true" className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
};
