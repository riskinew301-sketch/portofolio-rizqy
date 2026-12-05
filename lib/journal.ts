import type { JournalArticle } from "@/types";

function getArticleText(article: JournalArticle): string {
  return [
    article.title,
    article.excerpt,
    ...article.sections.flatMap((section) => [
      section.title,
      ...section.paragraphs,
      ...(section.table
        ? [section.table.caption, ...section.table.columns, ...section.table.rows.flat()]
        : []),
    ]),
  ].join(" ");
}

export function getJournalReadTime(article: JournalArticle): string {
  const words = getArticleText(article).trim().split(/\s+/u).filter(Boolean).length;
  return `${Math.max(1, Math.ceil(words / 200))} menit baca`;
}

export function filterJournalArticles(
  articles: readonly JournalArticle[],
  category: string,
  query: string,
): JournalArticle[] {
  const normalizedQuery = query.trim().toLocaleLowerCase("id");

  return articles.filter((article) => {
    if (category !== "Semua" && article.category !== category) return false;

    const searchable = [
      getArticleText(article),
      article.category,
      article.status,
      ...article.tags,
      article.achievement?.description ?? "",
    ].join(" ").toLocaleLowerCase("id");

    return searchable.includes(normalizedQuery);
  });
}
