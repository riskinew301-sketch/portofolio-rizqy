import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createElement as element } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

const root = new URL("../", import.meta.url);
const externals = Object.fromEntries([
  "react", "react/jsx-runtime", "@radix-ui/react-slot", "clsx", "tailwind-merge",
].map((name) => [name, import.meta.resolve(name)]));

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

const { ShinyButton } = await import(await sourceURL("components/ui/shiny-button.tsx", {
  "@/lib/utils": await sourceURL("lib/utils.ts"),
  "@/lib/use-prefers-reduced-motion": await sourceURL("lib/use-prefers-reduced-motion.ts"),
  "./shiny-button.module.css": `data:text/javascript,${encodeURIComponent('export default { button: "shiny-button" };')}`,
}));
const nextLink = await import("next/link.js");
const Link = nextLink.default.default ?? nextLink.default;
const render = (props = {}) => renderToStaticMarkup(element(ShinyButton, props));

test("ShinyButton starts at rest with a native button, square corners, and a readable label", () => {
  const html = render({ label: "Get In Touch" });
  assert.match(html, /^<button\b[^>]*type="button"/u);
  assert.match(html, /data-reduced-motion="true"/u);
  assert.match(html, /--shiny-radius:0px/u);
  assert.match(html, /--shiny-accent:var\(--accent-neon\)/u);
  assert.match(html, /<span>Get In Touch<\/span><\/button>$/u);
  assert.doesNotMatch(html, /<style\b|<img\b|<script\b|tabindex=/u);
  assert.match(render(), /<span>Get Started<\/span>/u);
});

test("Real Next.js links compose through Slot without nested buttons or replacement click routing", () => {
  for (const [href, label] of [["/projects", "Explore Projects"], ["/contact", "Get In Touch"]]) {
    const html = render({
      asChild: true,
      className: "sharp-card",
      children: element(Link, { href, className: "existing-link" }, element("span", null, label)),
    });
    assert.match(html, /^<a\b/u);
    assert.ok(html.includes(`href="${href}"`));
    assert.match(html, /class="shiny-button sharp-card existing-link"/u);
    assert.ok(html.includes(`<span>${label}</span>`));
    assert.doesNotMatch(html, /<button\b|type="button"|Get Started|aria-label=/u);
  }
});

test("Visual options retain the supplied shiny props without turning corners into pills", () => {
  const html = render({
    fillColor: "#00ff00", labelColor: "#09090b", accentColor: "#e0ffe0", accentSoftColor: "#ffffff",
    sweepDuration: 4, easeDuration: 0.5, arcWidth: 8, showSpeckle: false, showSheen: false,
  });
  for (const declaration of [
    "--shiny-fill:#00ff00", "--shiny-label:#09090b", "--shiny-accent:#e0ffe0", "--shiny-accent-soft:#ffffff",
    "--shiny-duration:4s", "--shiny-ease:0.5s", "--shiny-arc:8%", "--shiny-radius:0px",
  ]) assert.ok(html.includes(declaration));
  assert.match(html, /data-shiny-speckle="false" data-shiny-sheen="false"/u);
});

test("Invalid visual numbers are bounded before creating CSS values", () => {
  const html = render({ sweepDuration: Number.NaN, easeDuration: Number.POSITIVE_INFINITY, arcWidth: 100, cornerRadius: -20, speckleOpacity: 2 });
  for (const declaration of ["--shiny-duration:3s", "--shiny-ease:0.8s", "--shiny-arc:25%", "--shiny-radius:0px", "--shiny-speckle-opacity:1"]) {
    assert.ok(html.includes(declaration));
  }
  assert.doesNotMatch(html, /NaN|Infinity/u);
  assert.match(render({ sweepDuration: 0 }), /--shiny-duration:0.1s/u);
});

test("Native button attributes, disabled state, escaped text, and explicit style overrides are preserved", () => {
  const html = render({ label: '<img src=x onerror="alert(1)">', disabled: true, type: "submit", "aria-label": "Send", style: { "--shiny-fill": "#101010" } });
  assert.match(html, /disabled=""/u);
  assert.match(html, /type="submit"/u);
  assert.match(html, /aria-label="Send"/u);
  assert.match(html, /--shiny-fill:#101010/u);
  assert.match(html, /&lt;img/u);
  assert.doesNotMatch(html, /<img\b|onerror="alert/u);
});

test("Instances keep separate color/timing values without duplicated style tags or IDs", () => {
  const html = renderToStaticMarkup(element("div", null,
    element(ShinyButton, { label: "First", fillColor: "#00ff00", sweepDuration: 3 }),
    element(ShinyButton, { label: "Second", fillColor: "#141416", sweepDuration: 5 }),
  ));
  assert.equal((html.match(/data-shiny-button=""/gu) ?? []).length, 2);
  assert.equal((html.match(/--shiny-duration:3s/gu) ?? []).length, 1);
  assert.equal((html.match(/--shiny-duration:5s/gu) ?? []).length, 1);
  assert.doesNotMatch(html, /<style\b|\sid=/u);
});

test("Home applies the shiny treatment only to its two original square CTA destinations", async () => {
  const hero = await readFile(new URL("components/sections/HeroSection.tsx", root), "utf8");
  assert.equal((hero.match(/<ShinyButton\b/gu) ?? []).length, 2);
  assert.match(hero, /<ShinyButton\s+asChild[\s\S]*?fillColor="var\(--accent-neon\)"[\s\S]*?className="sharp-card"[\s\S]*?<Link href="\/projects">/u);
  assert.match(hero, /<ShinyButton asChild className="sharp-card">\s*<Link href="\/contact">/u);
  assert.match(hero, /ArrowUpRight aria-hidden="true"/u);
  assert.match(hero, /href="\/journal"/u);
  assert.match(hero, /animate=\{ready \? "visible" : "hidden"\}/u);
  assert.doesNotMatch(hero, /router\.push|window\.location|onClick=/u);
});

test("Shiny CSS preserves the supplied edge/speckle/sheen effects, focus and reduced-motion fallbacks", async () => {
  const css = await readFile(new URL("components/ui/shiny-button.module.css", root), "utf8");
  assert.match(css, /border-radius: var\(--shiny-radius, 0px\)/u);
  assert.match(css, /conic-gradient\(/u);
  assert.match(css, /mask-image: conic-gradient/u);
  assert.match(css, /background: radial-gradient/u);
  assert.match(css, /@keyframes shiny-sheen/u);
  assert.match(css, /:focus-visible\s*\{\s*outline: 2px solid var\(--accent-neon\)/u);
  assert.match(css, /min-height: 3rem/u);
  assert.match(css, /pointer-events: none/u);
  assert.match(css, /data-reduced-motion="false"[\s\S]*animation: shiny-sweep/u);
  assert.match(css, /data-reduced-motion="true"[\s\S]*animation: none;\s*transition: none/u);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*animation: none !important/u);
  assert.doesNotMatch(css, /(?:^|\n)(?:html|body|:root)\s*\{/u);
});

test("Projects retains its neon Software Archive label with no decorative marker", async () => {
  const source = await readFile(new URL("app/projects/page.tsx", root), "utf8");
  assert.match(source, /<div className="text-xs font-mono uppercase tracking-widest text-neon">\s*<span>SOFTWARE ARCHIVE<\/span>\s*<\/div>/u);
});
