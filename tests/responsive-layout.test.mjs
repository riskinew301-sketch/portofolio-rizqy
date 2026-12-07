import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import ts from "typescript";

const root = new URL("../", import.meta.url);
const source = (path) => readFile(new URL(path, root), "utf8");

async function moduleURL(path, aliases = {}) {
  let { outputText } = ts.transpileModule(await source(path), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  });
  for (const [specifier, target] of Object.entries(aliases)) {
    outputText = outputText.replaceAll(JSON.stringify(specifier), JSON.stringify(target));
  }
  return `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`;
}

test("Pixel words fit narrow phone widths without removing words or changing desktop glyphs", async () => {
  const { createPixelWords } = await import(await moduleURL("lib/pixel-headline.ts", {
    "@/data/pixel-font": await moduleURL("data/pixel-font.ts"),
  }));
  const titles = [
    "Software & Network Engineer | Google Student Ambassador 2026",
    "Projects & Case Studies", "Catatan & Eksplorasi", "Initiate Connection",
  ];
  for (const width of [320, 360, 375, 430]) {
    for (const title of titles) {
      const fontSize = title === titles[0] && width < 360 ? 32 : 36;
      for (const word of createPixelWords(title)) {
        const renderedWidth = (word.width + 0.2) / 10 * fontSize;
        assert.ok(renderedWidth <= width - 32, `${word.text} must fit the ${width}px viewport`);
      }
    }
  }
});

test("Home spacing and font refinements are upper-bounded while desktop sizes remain", async () => {
  const hero = await source("components/sections/HeroSection.tsx");
  assert.match(hero, /space-y-8 max-lg:space-y-6/u);
  assert.match(hero, /text-4xl sm:text-5xl md:text-6xl max-\[360px\]:text-\[2rem\] md:max-lg:text-5xl/u);
  assert.match(hero, /pt-4 max-sm:pt-1/u);
  const about = await source("components/sections/AboutSection.tsx");
  assert.match(about, /lg:col-span-5 space-y-4 md:max-lg:grid md:max-lg:grid-cols-2/u);
  for (const path of ["AboutSection", "MilestonesSection", "FeaturedProjectsSection"]) {
    assert.match(await source(`components/sections/${path}.tsx`), /text-3xl sm:text-4xl max-sm:text-2xl/u);
  }
});

test("Milestone and project carousels fit two complete cards only on portrait tablets", async () => {
  const css = await source("app/globals.css");
  assert.match(css, /@media \(768px <= width < 1024px\)\s*\{\s*\.milestone-card\s*\{\s*flex-basis: calc\(\(100% - 1\.25rem\) \/ 2\)/u);
  assert.match(css, /@media \(min-width: 1024px\)\s*\{\s*\.milestone-card\s*\{\s*flex-basis: calc\(\(100% - 2\.5rem\) \/ 3\)/u);
  const offers = await source("components/ui/offer-carousel.tsx");
  assert.match(offers, /w-\[min\(100%,20rem\)\] md:max-lg:w-\[calc\(\(100%_-_1\.25rem\)\/2\)\]/u);
  assert.match(offers, /px-1 max-lg:scroll-px-1 scrollbar-hide/u);
  const featured = await source("components/sections/FeaturedProjectsSection.tsx");
  assert.match(featured, /hover:underline max-lg:min-h-11/u);
});

test("Phone filters use two flexible columns and retain touch size and independent selection/preview", async () => {
  const css = await source("components/ui/filter-pills.module.css");
  assert.match(css, /@media \(width < 640px\)\s*\{\s*\.group\s*\{\s*display: grid;\s*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/u);
  assert.match(css, /min-height: 2\.75rem/u);
  assert.match(css, /\.pill\[aria-pressed="true"\]/u);
  assert.match(css, /\.pill:hover:not\(:disabled\)::before/u);
  assert.match(css, /\.pill:focus-visible:not\(:disabled\)::before/u);
  const component = await source("components/ui/filter-pills.tsx");
  assert.match(component, /aria-pressed=\{option\.value === value\}/u);
  assert.match(component, /onClick=\{\(\) => onValueChange\(option\.value\)\}/u);
});

test("Journal contains decorative resize overflow locally without clipping the entire page", async () => {
  const css = await source("components/ui/orbit-card-utils/orbit-card.css");
  assert.match(css, /@media \(width < 1024px\)\s*\{\s*\.orbit-card\s*\{\s*overflow: clip;\s*overflow-clip-margin: 0\.5rem/u);
  assert.match(css, /pointer-events: none/u);
  assert.match(css, /offset-path: inset\(0 round 10px\)/u);
  assert.doesNotMatch(await source("app/globals.css"), /overflow-x:\s*(?:hidden|clip)/u);
  const card = await source("app/journal/JournalDocumentCard.tsx");
  assert.match(card, /md:items-end md:pt-1 max-sm:items-stretch/u);
  assert.match(card, /<ShinyButton asChild className="sharp-card max-sm:w-full">/u);
  assert.match(card, /href=\{article\.documentUrl\}\s*target="_blank"\s*rel="noopener noreferrer"/u);
});

test("Contact and project archive tablets gain space without changing desktop columns or padding", async () => {
  const contact = await source("app/contact/page.tsx");
  assert.match(contact, /grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 md:max-lg:grid-cols-2 md:max-lg:gap-6/u);
  assert.match(contact, /space-y-16 max-lg:space-y-10/u);
  const projects = await source("app/projects/page.tsx");
  assert.match(projects, /grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8 md:max-lg:gap-5/u);
  const card = await source("components/ui/ProjectCard.tsx");
  assert.match(card, /p-4 sm:p-6 md:max-lg:p-5/u);
});

test("Tablet case studies use a side-by-side cover and shorter contents without changing desktop image sizes", async () => {
  const detail = await source("app/projects/[slug]/page.tsx");
  assert.match(detail, /lg:grid-cols-2 lg:p-8 md:max-lg:grid-cols-2 md:max-lg:gap-6/u);
  assert.match(detail, /lg:order-last md:max-lg:order-last/u);
  assert.match(detail, /sm:max-lg:grid sm:max-lg:grid-cols-2 sm:max-lg:gap-x-4 sm:max-lg:space-y-0/u);
  assert.match(detail, /sizes="\(min-width: 1200px\) 527px, \(min-width: 1024px\) calc\(\(100vw - 146px\) \/ 2\), \(min-width: 768px\) calc\(\(100vw - 122px\) \/ 2\)/u);
  assert.match(detail, /order-first aspect-\[16\/10\]/u);
});
