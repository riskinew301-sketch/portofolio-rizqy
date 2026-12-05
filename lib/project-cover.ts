import type { Project } from "@/types";

export function getProjectCover(project: Pick<Project, "slug" | "coverImage">) {
  return {
    // Keep the gallery and detail aligned with Featured Case Studies: this local cover is absent.
    src: project.slug === "laba-pintar"
      ? "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600&q=80"
      : project.coverImage,
    contain: project.slug === "gudang-meme",
  };
}
