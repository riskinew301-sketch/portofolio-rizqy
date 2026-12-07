import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createElement as element } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

const root = new URL("../", import.meta.url);
const externals = Object.fromEntries([
  "react", "react/jsx-runtime", "clsx", "tailwind-merge",
].map((name) => [name, import.meta.resolve(name)]));

async function sourceURL(relative, aliases = {}) {
  const source = await readFile(new URL(relative, root), "utf8");
  let code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  for (const [specifier, target] of Object.entries({ ...externals, ...aliases })) {
    code = code.replaceAll(JSON.stringify(specifier), JSON.stringify(target));
  }
  return `data:text/javascript;base64,${Buffer.from(code).toString("base64")}`;
}

const { GlowingShadow } = await import(await sourceURL("components/ui/glowing-shadow.tsx", {
  "@/lib/utils": await sourceURL("lib/utils.ts"),
  "@/lib/use-prefers-reduced-motion": await sourceURL("lib/use-prefers-reduced-motion.ts"),
  "./glowing-shadow.module.css": `data:text/javascript,export default ${encodeURIComponent(JSON.stringify({ container: "glow-container", glow: "glow", ring: "glow-ring", orbit: "glow-orbit", content: "glow-content" }))}`,
}));
const render = (props = {}, children = "Document summary") =>
  renderToStaticMarkup(element(GlowingShadow, props, children));

test("GlowingShadow adds a decorative halo without making nested document links into buttons", () => {
  const html = render({}, element("a", { href: "https://example.com/document" }, "Buka dokumen"));
  assert.match(html, /data-glowing-shadow="true"/u);
  assert.match(html, /aria-hidden="true" data-glow-layer="halo"/u);
  assert.match(html, /class="glow-ring"><span data-glow-layer="orbit" class="glow-orbit"><\/span><\/span><\/span>/u);
  assert.equal((html.match(/<a\b/gu) ?? []).length, 1);
  assert.doesNotMatch(html, /role="button"|tabindex|onclick|<button/u);
  assert.match(html, /data-glow-content="true"/u);
});

test("The glow is static on the server and accepts explicit local activation and pause", () => {
  assert.match(render(), /data-glow-motion="off"/u);
  assert.match(render({ motionEnabled: true }), /data-glow-motion="on"/u);
  assert.match(render({ motionEnabled: false }), /data-glow-motion="off"/u);
  assert.match(render({ radius: 32, className: "max-w-lg" }), /class="glow-container max-w-lg"[^>]*--glowing-shadow-radius:32px/u);
});

test("Halo CSS stays neon green, outside the content flow, and animates only when enabled", async () => {
  const css = await readFile(new URL("components/ui/glowing-shadow.module.css", root), "utf8");
  assert.match(css, /filter: blur\(14px\)/u);
  assert.match(css, /box-shadow:.*rgb\(0 255 0/u);
  assert.match(css, /\.container\[data-glow-motion="on"\] \.orbit\s*\{\s*animation: glow-orbit 4s/u);
  assert.match(css, /mask-composite: exclude/u);
  assert.match(css, /pointer-events: none/u);
  assert.doesNotMatch(css, /hue-animation|hsl\(|35vw|aspect-ratio|cursor: pointer/u);
  assert.match(css, /\.content\s*\{\s*position: relative/u);
});

test("The orbit animates transforms instead of repainting a gradient-angle property", async () => {
  const css = await readFile(new URL("components/ui/glowing-shadow.module.css", root), "utf8");
  assert.doesNotMatch(css, /@property|--glowing-shadow-angle/u);
  assert.match(css, /background: conic-gradient\(from 45deg/u);
  assert.match(css, /from\s*\{\s*transform: translate\(-50%, -50%\) rotate\(0turn\)/u);
  assert.match(css, /to\s*\{\s*transform: translate\(-50%, -50%\) rotate\(1turn\)/u);
  assert.match(css, /animation: glow-orbit 4s linear infinite;\s*will-change: transform/u);
});

test("Only the fixed decorative ring clips the light; the exterior halo stays visible", async () => {
  const css = await readFile(new URL("components/ui/glowing-shadow.module.css", root), "utf8");
  const container = css.match(/\.container\s*\{([^}]+)\}/su)?.[1];
  const halo = css.match(/\.glow\s*\{([^}]+)\}/su)?.[1];
  const ring = css.match(/\.ring\s*\{([^}]+)\}/su)?.[1];
  assert.ok(container && halo && ring);
  assert.doesNotMatch(container, /overflow: (?:hidden|clip)/u);
  assert.doesNotMatch(halo, /overflow: (?:hidden|clip)/u);
  assert.match(halo, /container-type: size/u);
  assert.match(ring, /overflow: hidden/u);
  assert.match(ring, /border-radius: inherit/u);
  assert.match(ring, /mask-composite: exclude/u);
  assert.match(css, /width: calc\(100cqw \+ 100cqh\);\s*height: calc\(100cqw \+ 100cqh\)/u);
});

test("Text children stay escaped and no demo assets are injected into the wrapper", () => {
  const html = render({}, '<script>alert("x")</script>');
  assert.match(html, /&lt;script&gt;/u);
  assert.doesNotMatch(html, /<script|<img|<video|<canvas|<iframe|Glowing Shadow/u);
});
