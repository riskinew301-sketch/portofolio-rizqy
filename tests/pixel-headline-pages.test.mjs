import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createElement as element } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

const root = new URL("../", import.meta.url);
const externals = Object.fromEntries([
  "react", "react/jsx-runtime", "gsap", "clsx", "tailwind-merge",
].map((name) => [name, import.meta.resolve(name)]));

async function sourceURL(relative, aliases = {}) {
  const source = await readFile(new URL(relative, root), "utf8");
  let code = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText;
  for (const [specifier, target] of Object.entries({ ...externals, ...aliases })) {
    code = code.replaceAll(JSON.stringify(specifier), JSON.stringify(target));
  }
  return `data:text/javascript;base64,${Buffer.from(code).toString("base64")}`;
}

const pixelFontURL = await sourceURL("data/pixel-font.ts");
const pixelWordsURL = await sourceURL("lib/pixel-headline.ts", {
  "@/data/pixel-font": pixelFontURL,
});
const { createPixelWords } = await import(pixelWordsURL);
const { PixelHeadline } = await import(await sourceURL("components/ui/pixel-headline.tsx", {
  "@/lib/pixel-headline": pixelWordsURL,
  "@/lib/utils": await sourceURL("lib/utils.ts"),
}));

test("Contact, Projects, and Journal reuse the Home SVG pixel headline component", async () => {
  const [hero, contact, projects, journal, pixelHeadline] = await Promise.all([
    readFile(new URL("components/sections/HeroSection.tsx", root), "utf8"),
    readFile(new URL("app/contact/page.tsx", root), "utf8"),
    readFile(new URL("app/projects/page.tsx", root), "utf8"),
    readFile(new URL("app/journal/JournalArchive.tsx", root), "utf8"),
    readFile(new URL("components/ui/pixel-headline.tsx", root), "utf8"),
  ]);

  for (const source of [hero, contact, projects, journal]) {
    assert.match(source, /import \{ PixelHeadline \} from "@\/components\/ui\/pixel-headline"/u);
  }
  assert.match(pixelHeadline, /<rect key=\{index\} data-pixel[^>]*width="0\.88" height="0\.88"/u);
  assert.match(pixelHeadline, /<span className="sr-only">\{text\}<\/span>/u);
  assert.match(pixelHeadline, /word\.muted && \(mutedClassName \?\? "text-zinc-500"\)/u);
  assert.match(projects, /<PixelHeadline\b[^>]*text="Projects & Case Studies"[^>]*accentAfter="&"/u);
  assert.match(projects, /mutedClassName="text-zinc-600"/u);
  assert.match(journal, /mutedClassName="text-zinc-600"/u);
  assert.doesNotMatch(await readFile(new URL("app/globals.css", root), "utf8"), /pixel-matrix-heading/u);
});

test("Shared pixel glyphs keep Contact and Journal accent colors and a muted ampersand", () => {
  const contact = createPixelWords("Initiate Connection", " ");
  assert.deepEqual(contact.map(({ text, accent, muted }) => ({ text, accent, muted })), [
    { text: "Initiate", accent: false, muted: false },
    { text: "Connection", accent: true, muted: false },
  ]);

  const journal = createPixelWords("Catatan & Eksplorasi", "&");
  assert.deepEqual(journal.map(({ text, accent, muted }) => ({ text, accent, muted })), [
    { text: "Catatan", accent: false, muted: false },
    { text: "&", accent: false, muted: true },
    { text: "Eksplorasi", accent: true, muted: false },
  ]);

  for (const word of [...contact, ...journal]) {
    assert.ok(word.pixels.length > 0, `expected bitmap pixels for ${word.text}`);
  }
});

test("Projects stays white while Case Studies uses the neon accent and its ampersand stays muted", () => {
  const projects = createPixelWords("Projects & Case Studies", "&");

  assert.deepEqual(projects.map(({ text, accent, muted }) => ({ text, accent, muted })), [
    { text: "Projects", accent: false, muted: false },
    { text: "&", accent: false, muted: true },
    { text: "Case", accent: true, muted: false },
    { text: "Studies", accent: true, muted: false },
  ]);
  assert.ok(projects.every((word) => word.pixels.length > 0));
});

test("All three titles server-render real bitmap squares and a single accessible text heading", () => {
  const titles = [
    { text: "Initiate Connection", accentAfter: " " },
    { text: "Catatan & Eksplorasi", accentAfter: "&", mutedClassName: "text-zinc-600" },
    { text: "Projects & Case Studies", accentAfter: "&", mutedClassName: "text-zinc-600" },
  ];

  for (const props of titles) {
    const html = renderToStaticMarkup(element(PixelHeadline, props));
    const words = createPixelWords(props.text, props.accentAfter, props.mutedWord);
    const expectedPixels = words.reduce((count, word) => count + word.pixels.length, 0);

    assert.match(html, /^<h1\b[^>]*data-pixel-headline="true"/u);
    assert.equal((html.match(/<h1\b/gu) ?? []).length, 1);
    assert.ok(html.includes(`<span class="sr-only">${props.text.replaceAll("&", "&amp;")}</span>`));
    assert.equal((html.match(/<rect data-pixel="true"/gu) ?? []).length, expectedPixels);
    assert.equal((html.match(/width="0\.88" height="0\.88"/gu) ?? []).length, expectedPixels);
    assert.equal((html.match(/<svg aria-hidden="true" focusable="false"/gu) ?? []).length, words.length);
    assert.equal((html.match(/data-pixel-accent=""/gu) ?? []).length, words.filter((word) => word.accent).length);
    if (props.mutedClassName) assert.match(html, /class="[^"]*text-zinc-600"/u);
    assert.doesNotMatch(html, /pixel-matrix-heading|mask-image/u);
  }
});

test("Home's default accent split and muted separator remain unchanged", () => {
  const text = "Software & Network Engineer | Google Student Ambassador 2026";
  const words = createPixelWords(text, "|");
  assert.deepEqual(words.map(({ text, accent, muted }) => ({ text, accent, muted })), [
    { text: "Software", accent: false, muted: false },
    { text: "&", accent: false, muted: false },
    { text: "Network", accent: false, muted: false },
    { text: "Engineer", accent: false, muted: false },
    { text: "|", accent: false, muted: true },
    { text: "Google", accent: true, muted: false },
    { text: "Student", accent: true, muted: false },
    { text: "Ambassador", accent: true, muted: false },
    { text: "2026", accent: true, muted: false },
  ]);
  const html = renderToStaticMarkup(element(PixelHeadline, { text, accentAfter: "|" }));
  assert.equal((html.match(/data-pixel-accent=""/gu) ?? []).length, 4);
  assert.match(html, /class="[^"]*text-zinc-500"/u);
});
