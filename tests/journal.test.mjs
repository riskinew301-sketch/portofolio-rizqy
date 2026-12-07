import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import ts from "typescript";

const root = new URL("../", import.meta.url);

// Use the project's TypeScript dependency; no test runner or runtime aliases needed.
async function sourceURL(relative, aliases = {}) {
  const source = await readFile(new URL(relative, root), "utf8");
  let output = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  for (const [specifier, target] of Object.entries(aliases)) {
    output = output.replaceAll(JSON.stringify(specifier), JSON.stringify(target));
  }
  return `data:text/javascript;base64,${Buffer.from(output).toString("base64")}`;
}

const journalURL = await sourceURL("data/journal.ts");
const { journalArticles: articles } = await import(journalURL);
const { filterJournalArticles: filter, getJournalReadTime: readTime } = await import(await sourceURL("lib/journal.ts"));
const { siteContent } = await import(await sourceURL("data/content.ts", { "@/data/journal": journalURL }));
const slugs = articles.map((article) => article.slug);
const emptyArticle = { ...articles[0], title: "", excerpt: "", sections: [] };

test("The real site content exposes the same three approved articles", () => {
  assert.equal(articles.length, 3);
  assert.strictEqual(siteContent.journalArticles, articles);
  assert.deepEqual(slugs, [
    "gagasan-laba-pintar",
    "rancangan-mobilenetv3-clahe-daun-jagung",
    "simulasi-segmentasi-jaringan-vlan",
  ]);
});

test("Slugs and section IDs are unique and safe for HTML identifiers", () => {
  assert.equal(new Set(slugs).size, slugs.length);
  const sectionIds = articles.flatMap((article) => article.sections.map((section) => section.id));
  assert.equal(new Set(sectionIds).size, sectionIds.length);
  for (const value of [...slugs, ...sectionIds]) assert.match(value, /^[a-z0-9]+(?:-[a-z0-9]+)*$/u);
});

test("All categories, individual contributions, and complete sections are present", () => {
  assert.deepEqual(articles.map((article) => article.category), ["Gagasan Produk", "Riset", "Catatan Teknis"]);
  for (const article of articles) {
    assert.match(article.contribution, /individu/u);
    assert.ok(article.status && article.statusNote && article.tags.length);
    assert.ok(article.sections.length >= 5);
    assert.ok(article.sections.every((section) => section.title && section.paragraphs.every((paragraph) => paragraph.trim())));
  }
});

test("Reading time is calculated at 200 words per minute with a one-minute minimum", () => {
  assert.equal(readTime(emptyArticle), "1 menit baca");
  assert.equal(readTime({ ...emptyArticle, title: Array(200).fill("kata").join(" ") }), "1 menit baca");
  assert.equal(readTime({ ...emptyArticle, title: Array(201).fill("kata").join(" ") }), "2 menit baca");
  assert.equal(readTime({ ...emptyArticle, excerpt: " \n\t " }), "1 menit baca");
});

test("Reading time includes section text and tables rather than old hardcoded times", () => {
  assert.equal(readTime({
    ...emptyArticle,
    sections: [{ id: "table", title: "", paragraphs: [], table: {
      caption: "", columns: [], rows: [[Array(201).fill("kata").join(" ")]],
    } }],
  }), "2 menit baca");
  for (const article of articles) {
    assert.equal(readTime(article), "3 menit baca");
    assert.equal(Object.hasOwn(article, "readTime"), false);
  }
});

test("Empty and whitespace queries retain the original article order", () => {
  assert.deepEqual(filter(articles, "Semua", "").map((article) => article.slug), slugs);
  assert.deepEqual(filter(articles, "Semua", " \n\t ").map((article) => article.slug), slugs);
});

test("Every category returns only its own article", () => {
  for (const article of articles) assert.deepEqual(filter(articles, article.category, ""), [article]);
  assert.deepEqual(filter(articles, "Unknown category", ""), []);
});

test("Search trims whitespace and ignores letter casing", () => {
  assert.deepEqual(filter(articles, "Semua", "  MoBiLeNeTv3  "), [articles[1]]);
  assert.deepEqual(filter(articles, "Semua", "lAbA pInTaR"), [articles[0]]);
});

test("Search covers topic tags, article bodies, table cells, and achievements", () => {
  assert.deepEqual(filter(articles, "Semua", "Computer Vision"), [articles[1]]);
  assert.deepEqual(filter(articles, "Semua", "penyusutan"), [articles[0]]);
  assert.deepEqual(filter(articles, "Semua", "Request timed out"), [articles[2]]);
  assert.deepEqual(filter(articles, "Semua", "2.000 pendaftar"), [articles[0]]);
});

test("Search and category filters combine rather than overriding one another", () => {
  assert.deepEqual(filter(articles, "Riset", "CLAHE"), [articles[1]]);
  assert.deepEqual(filter(articles, "Riset", "VLAN"), []);
  assert.deepEqual(filter(articles, "Semua", "no-such-note-123"), []);
});

test("Filtering never mutates or reorders the source content", () => {
  const before = JSON.stringify(articles);
  filter(articles, "Riset", "CLAHE").reverse();
  filter(articles, "Semua", "").pop();
  assert.equal(JSON.stringify(articles), before);
});

test("Conference selection distinguishes applicants from paper submissions", () => {
  assert.equal(articles[0].achievement.title, "500 paper terpilih se-Indonesia");
  assert.equal(articles[0].achievement.description, "Salah satu dari 500 paper terpilih se-Indonesia pada Konferensi Pemuda Nasional, dalam seleksi yang diikuti lebih dari 2.000 pendaftar.");
  assert.doesNotMatch(JSON.stringify(articles[0]), /2[.,]000\+? paper|25\s*%|peringkat|top 500/iu);
});

test("Each work links to the exact public document supplied by the author", () => {
  assert.deepEqual(articles.map((article) => article.documentUrl), [
    "https://drive.google.com/file/d/1M2l3JTTjMl3znwsTVRbYufiLzqr5SBfP/view?usp=sharing",
    "https://drive.google.com/file/d/1NJeDjseX94QCkvAz7zk7bn-zzx0rSsss/view?usp=sharing",
    "https://drive.google.com/file/d/1qjYQ9bnIgFTcs21_tqMIPrlKIO-S_fKc/view?usp=sharing",
  ]);
  for (const article of articles) {
    const url = new URL(article.documentUrl);
    assert.equal(url.protocol, "https:");
    assert.equal(url.hostname, "drive.google.com");
    assert.ok(article.excerpt.trim().split(/\s+/u).length <= 35, "Keep document summaries concise");
  }
});

test("Research is explicitly a plan, without fabricated experiment metrics", () => {
  const article = articles[1];
  assert.equal(article.status, "Rancangan penelitian");
  assert.match(article.statusNote, /Belum menyajikan hasil eksperimen/u);
  assert.doesNotMatch(JSON.stringify(article), /\d+(?:[.,]\d+)?\s*%|\d+\s*(?:ms|milidetik|citra)/u);
  assert.ok(article.sections.some((section) => section.paragraphs.some((paragraph) => paragraph.includes("Sebagai pengembangan rancangan"))));
});

test("The VLAN table preserves the report outcomes and has rectangular rows", () => {
  const table = articles[2].sections.find((section) => section.table)?.table;
  assert.ok(table);
  assert.equal(table.columns.length, 3);
  assert.ok(table.rows.every((row) => row.length === table.columns.length));
  assert.deepEqual(table.rows.map((row) => row[2]), ["0%", "100%"]);
  assert.match(JSON.stringify(articles[2]), /bukan bukti bahwa jaringan telah aman/u);
});

test("The related case-study destination exists in the actual projects", () => {
  const projectSlug = articles[0].relatedProject.slug;
  assert.equal(siteContent.projects.filter((project) => project.slug === projectSlug).length, 1);
  assert.equal(articles.filter((article) => article.relatedProject).length, 1);
});

test("Public Journal content contains no invented dates, old drafts, private paths, or PDFs", () => {
  const text = JSON.stringify(articles);
  assert.doesNotMatch(text, /[A-Z]:\\|[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}|\.pdf\b|<script|smtp|password/iu);
  assert.doesNotMatch(text, /81\.000|menembus-gsa-2026|eksplorasi-data-science-publik/u);
  for (const article of articles) {
    assert.equal(Object.hasOwn(article, "date"), false);
    assert.equal(Object.hasOwn(article, "styleTag"), false);
    assert.equal(Object.hasOwn(article, "thumbnail"), false);
    assert.equal(Object.hasOwn(article, "visual"), false);
  }
});
