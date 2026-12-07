import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createElement as element } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

const root = new URL("../", import.meta.url);
const externals = Object.fromEntries([
  "react", "react/jsx-runtime", "motion/react", "lucide-react", "clsx", "tailwind-merge", "gsap", "@radix-ui/react-slot",
].map((name) => [name, import.meta.resolve(name)]));
// Native Node ESM needs Next's file extension, unlike the application bundler.
externals["next/link"] = import.meta.resolve("next/link.js");

async function sourceURL(relative, aliases = {}, sourceOverride) {
  const source = sourceOverride ?? await readFile(new URL(relative, root), "utf8");
  let code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  for (const [specifier, target] of Object.entries({ ...externals, ...aliases })) {
    code = code.replaceAll(JSON.stringify(specifier), JSON.stringify(target));
  }
  return `data:text/javascript;base64,${Buffer.from(code).toString("base64")}`;
}

const utilsURL = await sourceURL("lib/utils.ts");
const pixelWordsURL = await sourceURL("lib/pixel-headline.ts", {
  "@/data/pixel-font": await sourceURL("data/pixel-font.ts"),
});
const pixelHeadlineURL = await sourceURL("components/ui/pixel-headline.tsx", {
  "@/lib/pixel-headline": pixelWordsURL,
  "@/lib/utils": utilsURL,
});
const motionPreferenceURL = await sourceURL("lib/use-prefers-reduced-motion.ts");
const shinyButtonURL = await sourceURL("components/ui/shiny-button.tsx", {
  "@/lib/utils": utilsURL,
  "@/lib/use-prefers-reduced-motion": motionPreferenceURL,
  "./shiny-button.module.css": `data:text/javascript,${encodeURIComponent('export default { button: "shiny-button" };')}`,
});
const orbitCardSource = (await readFile(new URL("components/ui/orbit-card.tsx", root), "utf8"))
  .replace('import "./orbit-card-utils/orbit-card.css";', "");
const orbitCardURL = await sourceURL("components/ui/orbit-card.tsx", {
  "@/lib/utils": utilsURL,
  "@/lib/use-prefers-reduced-motion": motionPreferenceURL,
}, orbitCardSource);
const documentCardURL = await sourceURL("app/journal/JournalDocumentCard.tsx", {
  "@/components/ui/orbit-card": orbitCardURL,
  "@/components/ui/shiny-button": shinyButtonURL,
});
const { JournalDocumentCard } = await import(documentCardURL);
const filterPillsURL = await sourceURL("components/ui/filter-pills.tsx", {
  "./filter-pills.module.css": `data:text/javascript,${encodeURIComponent('export default { group: "filter-group", pill: "filter-pill", label: "filter-label", count: "filter-count" };')}`,
});
const archiveAliases = {
  "@/lib/journal": await sourceURL("lib/journal.ts"),
  "@/lib/use-hydrated": await sourceURL("lib/use-hydrated.ts"),
  "@/components/ui/pixel-headline": pixelHeadlineURL,
  "@/components/ui/filter-pills": filterPillsURL,
  "./JournalDocumentCard": documentCardURL,
};
const { JournalArchive } = await import(await sourceURL("app/journal/JournalArchive.tsx", archiveAliases));
const { journalArticles: articles } = await import(await sourceURL("data/journal.ts"));
const render = (items = articles) => renderToStaticMarkup(element(JournalArchive, { articles: items }));
const plain = (html) => html.replace(/<[^>]*>/gu, " ").replace(/\s+/gu, " ").trim();

test("The real archive renders all three summaries directly, without panels or a modal", () => {
  const html = render();
  assert.match(html, /<h1\b[^>]*data-pixel-headline=/u);
  assert.match(html, /<p class="font-mono text-xs uppercase tracking-widest text-neon">Journal<\/p>/u);
  assert.match(html, /<span class="sr-only">Catatan &amp; Eksplorasi<\/span>/u);
  assert.ok((html.match(/data-pixel="true"/gu) ?? []).length > 0);
  assert.equal((html.match(/data-journal-document=/gu) ?? []).length, 3);
  assert.equal((html.match(/<h2\b/gu) ?? []).length, 3);
  assert.match(html, /aria-label="Daftar dokumen"/u);
  assert.doesNotMatch(html, /data-feature-trigger|data-feature-frame|<dialog|aria-haspopup|menit baca|Pilih catatan/u);
  for (const article of articles) {
    assert.ok(plain(html).includes(article.title));
    assert.ok(plain(html).includes(article.excerpt));
  }
});

test("Journal uses the same global Lenis wheel path as Home and Projects", () => {
  const html = render();
  assert.doesNotMatch(html, /data-lenis-prevent(?:-wheel|-touch|-vertical|-horizontal)?/u);
});

test("Journal keeps global Lenis enabled and pauses orbit dots without React state updates", async () => {
  const source = await readFile(new URL("app/journal/JournalArchive.tsx", root), "utf8");
  assert.match(source, /<div ref=\{archiveRef\} className=/u);
  assert.doesNotMatch(source, /data-lenis-prevent/u);
  assert.match(source, /window\.addEventListener\("scroll", handleScroll, \{ passive: true \}\)/u);
  assert.match(source, /archive\.dataset\.journalScrolling = "true"/u);
  assert.match(source, /archive\.removeAttribute\("data-journal-scrolling"\)/u);
  assert.match(source, /\}, 180\)/u);
  assert.doesNotMatch(source, /backdrop-filter|setState\(/u);
  const css = await readFile(new URL("components/ui/orbit-card-utils/orbit-card.css", root), "utf8");
  assert.match(css, /\[data-journal-scrolling="true"\] \.orbit-card__dot\s*\{\s*animation-play-state: paused !important;/u);
});

test("Each document is a charcoal OrbitCard with seven decorative dots and no glass filters", () => {
  const html = render();
  assert.equal((html.match(/data-orbit-card="true"/gu) ?? []).length, 3);
  assert.equal((html.match(/data-orbit-mode="hover"/gu) ?? []).length, 3);
  assert.equal((html.match(/data-orbit-motion="off"/gu) ?? []).length, 3);
  assert.equal((html.match(/data-journal-document="/gu) ?? []).length, 3);
  assert.equal((html.match(/class="orbit-card__dot"/gu) ?? []).length, 21);
  assert.match(html, /style="--orbit-color:#00ff00"/u);
  assert.doesNotMatch(html, /data-glass-card|data-glass-layer|backdrop-filter|data-glowing-shadow/u);
});

test("Orbit cards are decorative without taking focus away from their document and project links", () => {
  const html = render();
  assert.equal((html.match(/aria-labelledby="journal-/gu) ?? []).length, 3);
  assert.doesNotMatch(html, /<article[^>]*tabindex=|role="button"/u);
  assert.equal((html.match(/class="orbit-card__dot"/gu) ?? []).length, 21);
  const enabled = renderToStaticMarkup(element(JournalDocumentCard, { article: articles[0], motionEnabled: true }));
  assert.match(enabled, /data-orbit-motion="on"/u);
});

test("Orbit styling is locally scoped, motion-path based, and gated to hover/focus", async () => {
  const css = await readFile(new URL("components/ui/orbit-card-utils/orbit-card.css", root), "utf8");
  const globalCss = await readFile(new URL("app/globals.css", root), "utf8");
  assert.match(css, /@supports \(offset-path: inset\(0 round 10px\)\)/u);
  assert.match(css, /data-orbit-motion="on"\]:is\(:hover, :focus-visible, :focus-within\)/u);
  assert.match(css, /animation-play-state: running/u);
  assert.match(css, /pointer-events: none/u);
  assert.doesNotMatch(css, /backdrop-filter|hue-rotate|url\(/u);
  assert.match(globalCss, /@keyframes orbit-card-travel/u);
  assert.match(globalCss, /offset-distance: 100%/u);
  assert.doesNotMatch(css, /(?:^|\n)(?:body|html|main|:root)\b/u);
});

test("Journal dots remain still in server HTML and add no animation controls", () => {
  const html = render();
  assert.equal((html.match(/data-orbit-motion="off"/gu) ?? []).length, 3);
  assert.equal((html.match(/data-orbit-mode="hover"/gu) ?? []).length, 3);
  assert.doesNotMatch(html, /Aktifkan animasi|Jeda animasi|Animasi aktif|Animasi dijeda|Gerak dikurangi/u);
  assert.equal((html.match(/<button\b/gu) ?? []).length, new Set(articles.map((article) => article.category)).size + 1);
});

test("Every document opens its matching approved URL in a protected new tab", () => {
  for (const article of articles) {
    const html = renderToStaticMarkup(element(JournalDocumentCard, { article }));
    const external = [...html.matchAll(/<a\b[^>]*>/gu)].map((match) => match[0]).find((tag) => tag.includes('target="_blank"'));
    assert.ok(external?.includes(`href="${article.documentUrl}"`));
    assert.match(external, /rel="noopener noreferrer"/u);
    assert.ok(external.includes(`aria-label="Buka dokumen: ${article.title} (Google Drive, tab baru)"`));
    assert.doesNotMatch(external, /disabled|aria-disabled|onclick/iu);
    assert.ok(plain(html).includes("Google Drive · tab baru"));
  }
});

test("Cards expose work status and the exact approved selection wording, not full article bodies", () => {
  for (const article of articles) {
    const html = renderToStaticMarkup(element(JournalDocumentCard, { article }));
    const text = plain(html);
    assert.ok(text.includes(article.status));
    assert.ok(!text.includes(article.sections[0].paragraphs[0]));
    if (article.achievement) assert.ok(text.includes(article.achievement.description));
    assert.doesNotMatch(html, /<img|<video|<picture|<canvas|<iframe|<embed|<object|<table/iu);
  }
});

test("Every document article has a unique visible heading and valid accessible label", () => {
  const html = render();
  const ids = [...html.matchAll(/\sid="([^"]+)"/gu)].map((match) => match[1]);
  assert.equal(ids.length, new Set(ids).size);
  for (const article of articles) {
    assert.ok(html.includes(`aria-labelledby="journal-${article.slug}"`));
    assert.match(html, new RegExp(`<h2 id="journal-${article.slug}" class="(?![^"]*sr-only)`, "u"));
  }
});

test("The Laba Pintar case study remains reachable without opening a reader", () => {
  const html = render();
  assert.equal((html.match(/href="\/projects\/laba-pintar"/gu) ?? []).length, 1);
  assert.ok(plain(html).includes("Case study Laba Pintar"));
});

test("Document links work in initial HTML while search and filters wait for hydration", () => {
  const html = render();
  assert.equal((html.match(/target="_blank"/gu) ?? []).length, 3);
  assert.match(html, /<input[^>]*type="search"[^>]*disabled=""/u);
  assert.equal((html.match(/<button[^>]*disabled=""/gu) ?? []).length, new Set(articles.map((article) => article.category)).size + 1);
  assert.match(html, /aria-pressed="true"/u);
  assert.match(html, /role="status"/u);
});

test("Every document link reuses Home's square shiny treatment without changing its content or native behavior", () => {
  const html = render();
  const links = [...html.matchAll(/<a\b(?=[^>]*data-shiny-button="")[^>]*>[\s\S]*?<\/a>/gu)].map((match) => match[0]);
  assert.equal(links.length, articles.length);
  for (const link of links) {
    assert.match(link, /class="shiny-button sharp-card max-sm:w-full"/u);
    assert.match(link, /--shiny-radius:0px/u);
    assert.match(link, /--shiny-duration:3s/u);
    assert.match(link, /--shiny-fill:#141416/u);
    assert.match(link, /--shiny-label:#e4e4e7/u);
    assert.match(link, /data-shiny-speckle="true"/u);
    assert.match(link, /data-shiny-sheen="true"/u);
    assert.match(link, /data-reduced-motion="true"/u);
    assert.match(link, /<span>Buka dokumen<\/span>/u);
    assert.match(link, /aria-hidden="true"/u);
    assert.doesNotMatch(link, /<button\b|onClick|type="button"|Get Started/u);
  }
});

test("Journal category pills keep their counts, one selected filter, and the real result target", () => {
  const html = render();
  const group = html.match(/<div role="group" aria-label="Filter kategori catatan"[^>]*>([\s\S]*?)<\/div>/u)?.[1] ?? "";
  const buttons = [...group.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gu)];

  assert.equal(buttons.length, 4);
  assert.equal((group.match(/aria-pressed="true"/gu) ?? []).length, 1);
  for (const [, attributes, content] of buttons) {
    assert.match(attributes, /aria-controls="journal-results"/u);
    const value = attributes.match(/value="([^"]+)"/u)?.[1];
    const count = value === "Semua" ? articles.length : articles.filter((article) => article.category === value).length;
    assert.ok(content.includes(`<span class="filter-count">${count}</span>`));
  }
});

test("Empty archives keep the reset state and no broken document links", () => {
  const html = render([]);
  assert.ok(plain(html).includes("Belum ada catatan yang cocok."));
  assert.ok(plain(html).includes("Reset pencarian &amp; filter"));
  assert.doesNotMatch(html, /data-journal-document|target="_blank"/u);
});

test("Document titles and summaries remain escaped text", () => {
  const html = renderToStaticMarkup(element(JournalDocumentCard, {
    article: { ...articles[0], title: '<script>alert("x")</script>', excerpt: '<img src=x onerror="alert(1)">' },
  }));
  assert.match(html, /&lt;script&gt;/u);
  assert.match(html, /&lt;img/u);
  assert.doesNotMatch(html, /<script|<img/iu);
});
