import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createElement as element } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

const root = new URL("../", import.meta.url);
const externalImports = Object.fromEntries([
  "react", "react/jsx-runtime", "lucide-react",
].map((name) => [name, import.meta.resolve(name)]));

async function sourceURL(relative, aliases = {}) {
  const source = (await readFile(new URL(relative, root), "utf8"))
    .replace('import styles from "./microkit-social-highlight-cards.module.css";', 'const styles = { links: "social-links", card: "social-card", glow: "social-glow", accent: "social-accent", icon: "social-icon" };');
  let code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  for (const [specifier, target] of Object.entries({ ...externalImports, ...aliases })) {
    code = code.replaceAll(JSON.stringify(specifier), JSON.stringify(target));
  }
  return `data:text/javascript;base64,${Buffer.from(code).toString("base64")}`;
}

const moduleURL = await sourceURL("components/ui/microkit-social-highlight-cards.tsx");
const { SocialHighlightCards } = await import(moduleURL);
const links = [
  { label: "Email Rizqy", href: "mailto:riskinew301@gmail.com", highlight: "#00ff00", icon: "email" },
  { label: "Rizqy di GitHub", href: "https://github.com/riskinew301-sketch", highlight: "#f4f4f5", icon: "github" },
  { label: "Rizqy di LinkedIn", href: "https://www.linkedin.com/in/rizqy-naufal-pradana-420014345/", highlight: "#0a66c2", icon: "linkedin" },
  { label: "Rizqy di Instagram", href: "https://www.instagram.com/riznfpradana?igsh=NmlmZnU1aG84eXpp", highlight: "#e4405f", icon: "instagram" },
];
const render = () => renderToStaticMarkup(element(SocialHighlightCards, { links }));

test("Social highlight cards render the supplied email, profile URLs, labels, and highlight colors", () => {
  const html = render();
  assert.match(html, /<nav\b[^>]*aria-label="Email dan profil sosial"/u);
  assert.equal((html.match(/<a\b/gu) ?? []).length, links.length);
  for (const link of links) {
    assert.ok(html.includes(`href="${link.href}"`));
    assert.ok(html.includes(`aria-label="${link.label}"`));
    assert.ok(html.includes(`--social-highlight:${link.highlight}`));
  }
  assert.match(html, /href="mailto:riskinew301@gmail\.com"/u);
  assert.match(html, /href="https:\/\/github\.com\/riskinew301-sketch"/u);
  assert.match(html, /href="https:\/\/www\.linkedin\.com\/in\/rizqy-naufal-pradana-420014345\/"/u);
  assert.match(html, /href="https:\/\/www\.instagram\.com\/riznfpradana\?igsh=NmlmZnU1aG84eXpp"/u);
  assert.doesNotMatch(html, /henrique|hbarone|target="_blank"[^>]*href="mailto:/iu);
});

test("External social links open safely; email uses the configured mail application", () => {
  const html = render();
  const anchors = [...html.matchAll(/<a\b[^>]*>/gu)].map(([tag]) => tag);
  const email = anchors.find((tag) => tag.includes('href="mailto:'));
  assert.ok(email);
  assert.doesNotMatch(email, /target=|rel=/u);
  for (const tag of anchors.filter((anchor) => anchor.includes('target="_blank"'))) {
    assert.match(tag, /rel="noopener noreferrer"/u);
  }
  assert.equal(anchors.filter((tag) => tag.includes('target="_blank"')).length, 3);
  const icons = [...html.matchAll(/<svg\b[^>]*>/gu)].map(([tag]) => tag);
  assert.equal(icons.length, links.length);
  for (const icon of icons) {
    assert.match(icon, /aria-hidden="true"/u);
  }
});

test("Social highlight navigation accepts a custom accessible label", () => {
  const html = renderToStaticMarkup(element(SocialHighlightCards, { links, label: "Profil di footer" }));
  assert.match(html, /<nav\b[^>]*aria-label="Profil di footer"/u);
});

test("Footer renders the shared social card component from profile content", async () => {
  const source = await readFile(new URL("components/layout/Footer.tsx", root), "utf8");
  assert.match(source, /import \{ SocialHighlightCards, type SocialHighlightLink \} from "@\/components\/ui\/microkit-social-highlight-cards"/u);
  assert.match(source, /<SocialHighlightCards links=\{footerSocialLinks\} \/>/u);
  assert.match(source, /href: `mailto:\$\{siteContent\.profile\.email\}`/u);
  assert.match(source, /href: siteContent\.profile\.github/u);
  assert.match(source, /href: siteContent\.profile\.linkedin/u);
  assert.match(source, /href: siteContent\.profile\.instagram/u);
});

test("Social highlight styles include focus, touch sizing, and reduced-motion support", async () => {
  const css = await readFile(new URL("components/ui/microkit-social-highlight-cards.module.css", root), "utf8");
  assert.match(css, /\.card:focus-visible/u);
  assert.match(css, /@media \(max-width: 420px\)/u);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/u);
  assert.match(css, /color-mix\(in srgb, var\(--social-highlight\) 12%, transparent\)/u);
  assert.match(css, /pointer-events: none/u);
});
