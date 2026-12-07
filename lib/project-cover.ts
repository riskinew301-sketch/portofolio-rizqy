import type { Project } from "@/types";

export function getProjectCover(project: Pick<Project, "slug" | "coverImage">) {
  return {
    src: project.coverImage,
    contain: project.slug === "gudang-meme",
  };
}
