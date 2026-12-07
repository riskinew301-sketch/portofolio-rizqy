import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createElement as element } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

const root = new URL("../", import.meta.url);
const externals = Object.fromEntries([
  "react", "react/jsx-runtime", "lucide-react", "clsx", "tailwind-merge",
].map((name) => [name, import.meta.resolve(name)]));

async function sourceURL(relative, aliases = {}, sourceOverride) {
  const source = sourceOverride ?? await readFile(new URL(relative, root), "utf8");
  const code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  let resolved = code;
  for (const [specifier, target] of Object.entries({ ...externals, ...aliases })) {
    resolved = resolved.replaceAll(JSON.stringify(specifier), JSON.stringify(target));
  }
  return `data:text/javascript;base64,${Buffer.from(resolved).toString("base64")}`;
}

const utilsURL = await sourceURL("lib/utils.ts");
const motionPreferenceURL = await sourceURL("lib/use-prefers-reduced-motion.ts");
const source = (await readFile(new URL("components/ui/orbit-card.tsx", root), "utf8"))
  .replace('import "./orbit-card-utils/orbit-card.css";', "");
const { OrbitCard, OrbitMarquee } = await import(await sourceURL("components/ui/orbit-card.tsx", {
  "@/lib/utils": utilsURL,
  "@/lib/use-prefers-reduced-motion": motionPreferenceURL,
}, source));
const person = { id: "writer", name: "Journal item", role: "A concise, factual summary.", color: "#00ff00" };
const render = (props = {}) => renderToStaticMarkup(element(OrbitCard, { person, ...props }));

test("OrbitCard renders its text and exactly seven non-interactive orbit dots", () => {
  const html = render();
  assert.match(html, /data-orbit-card="true"/u);
  assert.match(html, /data-orbit-mode="hover"/u);
  assert.match(html, /style="--orbit-color:#00ff00"/u);
  assert.equal((html.match(/class="orbit-card__dot"/gu) ?? []).length, 7);
  assert.match(html, /aria-hidden="true" class="orbit-card__dot"/u);
  assert.match(html, /Journal item/u);
  assert.match(html, /A concise, factual summary\./u);
  assert.match(html, /tabindex="0"/u);
  assert.doesNotMatch(html, /backdrop-filter|<img|<iframe/u);
});

test("OrbitCard follows reduced motion by default and accepts a local explicit override", () => {
  assert.match(render(), /data-orbit-motion="off"/u);
  assert.match(render({ motionEnabled: true }), /data-orbit-motion="on"/u);
  assert.match(render({ motionEnabled: false }), /data-orbit-motion="off"/u);
});

test("Decorative and nested-link cards do not add duplicate keyboard stops", () => {
  const decorative = render({ decorative: true });
  assert.match(decorative, /aria-hidden="true"[^>]*inert=""/u);
  assert.doesNotMatch(decorative, /tabindex=/u);
  const linked = render({ person: { ...person, href: "https://example.com" } });
  assert.match(linked, /<a href="https:\/\/example\.com">Journal item<\/a>/u);
  assert.doesNotMatch(linked, /<article[^>]*tabindex=/u);
});

test("Reduced-motion server rendering leaves the marquee static and accessible", () => {
  const people = [person, { ...person, id: "reader", name: "Reader" }];
  const html = renderToStaticMarkup(element(OrbitMarquee, { people, label: "Contributors" }));
  assert.match(html, /<ul aria-label="Contributors" class="grid/u);
  assert.equal((html.match(/data-orbit-card="true"/gu) ?? []).length, 2);
  assert.doesNotMatch(html, /data-orbit-marquee|aria-label="Previous"|aria-label="Next"/u);
});

test("Orbit dot styles animate only on hover or focus and degrade without motion-path support", async () => {
  const css = await readFile(new URL("components/ui/orbit-card-utils/orbit-card.css", root), "utf8");
  assert.match(css, /@supports \(offset-path: inset\(0 round 10px\)\)/u);
  assert.match(css, /animation: orbit-card-travel 4\.2s linear infinite paused/u);
  assert.match(css, /:hover, :focus-visible, :focus-within/u);
  assert.match(css, /animation-play-state: running/u);
  assert.match(css, /prefers-reduced-motion: reduce/u);
  assert.match(css, /pointer-events: none/u);
});
