import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

const root = new URL("../", import.meta.url);
const externals = Object.fromEntries([
  "react", "react/jsx-runtime", "framer-motion", "lucide-react",
].map((name) => [name, import.meta.resolve(name)]));
externals["next/image"] = `data:text/javascript;base64,${Buffer.from(
  `import image from ${JSON.stringify(import.meta.resolve("next/image.js"))}; export default image.default ?? image;`,
).toString("base64")}`;

async function sourceURL(relative, aliases = {}) {
  const source = await readFile(new URL(relative, root), "utf8");
  let { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  });
  for (const [specifier, target] of Object.entries({ ...externals, ...aliases })) {
    outputText = outputText.replaceAll(JSON.stringify(specifier), JSON.stringify(target));
  }
  return `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`;
}

const contentURL = await sourceURL("data/content.ts", {
  "@/data/journal": await sourceURL("data/journal.ts"),
});
const { siteContent } = await import(contentURL);
const accordionURL = `data:text/javascript,${encodeURIComponent('export function CertificateAccordion() { return null; }')}`;
async function loadSection(dataURL = contentURL) {
  return import(await sourceURL("components/sections/MilestonesSection.tsx", {
    "@/data/content": dataURL,
    "@/components/ui/certificate-accordion": accordionURL,
  }));
}
const { MilestonesSection } = await loadSection();
const render = () => renderToStaticMarkup(createElement(MilestonesSection));
const arrowLinks = (html) => [...html.matchAll(/<a\b(?=[^>]*class="milestone-card-notch-icon [^"]*")[^>]*>[\s\S]*?<\/a>/gu)].map((match) => match[0]);
const escapeAttribute = (value) => value.replaceAll("&", "&amp;");

test("All five photo arrows are native, accessible links available in the initial HTML", () => {
  const html = render();
  const links = arrowLinks(html);
  assert.equal(links.length, siteContent.milestones.length);
  for (const [index, milestone] of siteContent.milestones.entries()) {
    const link = links[index];
    const label = milestone.credentialUrl ? "Buka sertifikat" : "Lihat foto";
    assert.ok(link.includes(`href="${escapeAttribute(milestone.credentialUrl ?? milestone.imageUrl)}"`));
    assert.ok(link.includes(`aria-label="${escapeAttribute(`${label}: ${milestone.title} (tab baru)`)}"`));
    assert.match(link, /target="_blank" rel="noopener noreferrer"/u);
    assert.match(link, /<svg\b[^>]*aria-hidden="true"/u);
    assert.doesNotMatch(link, /<button\b|tabindex="-1"|aria-disabled|onclick=/iu);
  }
  assert.doesNotMatch(html, /class="milestone-card-notch" aria-hidden="true"/u);
});

test("Certificate arrows keep approved credential URLs and other arrows use the existing documentation photos", () => {
  const links = arrowLinks(render());
  assert.equal(links.filter((link) => link.includes('aria-label="Buka sertifikat:')).length, 3);
  assert.equal(links.filter((link) => link.includes('aria-label="Lihat foto:')).length, 2);
  for (const milestone of siteContent.milestones.filter((item) => !item.credentialUrl)) {
    assert.ok(links.some((link) => link.includes(`href="${milestone.imageUrl}"`)));
  }
  assert.ok(links.every((link) => !link.includes('href="#"')));
});

test("A record without a credential or a photo keeps a decorative icon instead of a dead link", async () => {
  const milestones = [{ ...siteContent.milestones[0], credentialUrl: undefined, imageUrl: undefined }];
  const dataURL = `data:text/javascript,${encodeURIComponent(`export const siteContent = ${JSON.stringify({ ...siteContent, milestones })};`)}`;
  const { MilestonesSection: Section } = await loadSection(dataURL);
  const html = renderToStaticMarkup(createElement(Section));
  assert.equal(arrowLinks(html).length, 0);
  assert.match(html, /<span aria-hidden="true" class="milestone-card-notch-icon/u);
  assert.match(html, /IMAGE PLACEHOLDER/u);
  assert.doesNotMatch(html, /href="(?:#|undefined)"/u);
});

test("The notch sits outside the photo's rounded clip so neither the corner nor keyboard focus is cut off", () => {
  const html = render();
  assert.equal((html.match(/class="milestone-card-visual"/gu) ?? []).length, siteContent.milestones.length);
  assert.equal((html.match(/<span class="milestone-card-year">[^<]*<\/span><\/div><div class="milestone-card-notch">/gu) ?? []).length, siteContent.milestones.length);
});

test("Corner styling clips the photo only and overlaps the notch using the same card surface", async () => {
  const css = await readFile(new URL("app/globals.css", root), "utf8");
  const media = css.match(/\.milestone-card-media\s*\{([^}]+)\}/u)?.[1] ?? "";
  const visual = css.match(/\.milestone-card-visual\s*\{([^}]+)\}/u)?.[1] ?? "";
  const notch = css.match(/\.milestone-card-notch\s*\{([^}]+)\}/u)?.[1] ?? "";
  assert.match(media, /aspect-ratio: 1\.35/u);
  assert.doesNotMatch(media, /overflow:\s*(?:hidden|clip)/u);
  assert.match(visual, /overflow: hidden/u);
  assert.match(visual, /border-radius: inherit/u);
  assert.match(notch, /right: -1px/u);
  assert.match(notch, /bottom: -1px/u);
  assert.match(notch, /background: var\(--milestone-card-surface, var\(--background\)\)/u);
  assert.match(css, /\.milestone-card-notch-icon:focus-visible\s*\{\s*outline: 2px solid var\(--accent-neon\)/u);
});

test("Titles, descriptions, badges, and the existing keyboard/carousel navigation remain intact", async () => {
  const html = render();
  const text = html.replace(/<[^>]*>/gu, " ").replace(/\s+/gu, " ");
  for (const milestone of siteContent.milestones) {
    assert.ok(text.includes(escapeAttribute(milestone.title)));
    assert.ok(text.includes(escapeAttribute(milestone.description)));
  }
  assert.match(html, /aria-label="Previous milestone"/u);
  assert.match(html, /aria-label="Next milestone"/u);
  const source = await readFile(new URL("components/sections/MilestonesSection.tsx", root), "utf8");
  assert.match(source, /event\.target !== event\.currentTarget/u);
  assert.match(source, /event\.key === "ArrowLeft" \|\| event\.key === "ArrowRight"/u);
  assert.match(source, /scrollMilestones\("right"\)/u);
  assert.match(source, /px-1 scroll-px-1 scrollbar-hide snap-x snap-mandatory/u);
});
