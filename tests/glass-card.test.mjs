import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createElement as element } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

const root = new URL("../", import.meta.url);
const externals = Object.fromEntries([
  "react", "react/jsx-runtime", "motion/react", "clsx", "tailwind-merge",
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

const { default: GlassCard } = await import(await sourceURL("components/ui/glass-card.tsx", {
  "@/lib/utils": await sourceURL("lib/utils.ts"),
  "@/lib/use-prefers-reduced-motion": await sourceURL("lib/use-prefers-reduced-motion.ts"),
}));
const render = (props = {}, children = "Document summary") =>
  renderToStaticMarkup(element(GlassCard, props, children));
const layerTag = (html, layer) => html.match(new RegExp(`<div[^>]*data-glass-layer="${layer}"[^>]*>`, "u"))?.[0];

test("Glass defaults preserve the supplied pane dimensions, tint, and lighting", () => {
  const html = render();
  assert.match(html, /border-radius:26px/u);
  assert.match(layerTag(html, "body"), /blur\(11px\) saturate\(160%\) brightness\(1\.02\)/u);
  assert.match(layerTag(html, "body"), /background-color:oklch\(1 0 0 \/ 0\.1\)/u);
  assert.match(layerTag(html, "body"), /border-radius:14px/u);
  assert.match(layerTag(html, "body"), /inset:12px/u);
  assert.match(layerTag(html, "rim"), /padding:12px/u);
  assert.match(layerTag(html, "rim"), /blur\(1px\) saturate\(172%\) brightness\(1\.07\)/u);
  assert.match(html, /data-glass-content="true"[^>]*padding:22px/u);
  for (const layer of ["chromatic-rim", "specular", "sweep", "border"]) assert.ok(layerTag(html, layer));
});

test("The SSR fallback works without browser APIs, unbacked filter IDs, or extra controls", () => {
  const html = render({}, element("a", { href: "https://example.com/document" }, "Buka dokumen"));
  assert.doesNotMatch(html, /<svg|url\(#glass-refraction|tabindex|<button|role="button"|<dialog/iu);
  assert.equal((html.match(/<a\b/gu) ?? []).length, 1);
  assert.ok(html.includes('href="https://example.com/document"'));
  for (const layer of ["body", "rim", "border"]) {
    assert.match(layerTag(html, layer), /aria-hidden="true"/u);
    assert.match(layerTag(html, layer), /pointer-events-none/u);
  }
  assert.match(html, /aria-hidden="true" class="pointer-events-none absolute inset-0 isolate/u);
});

test("Custom pane properties determine blur, rim mask, inner radius, and safe content padding", () => {
  const html = render({ blur: 24, radius: 32, rimWidth: 14, tint: "#102012", className: "w-full min-w-0" });
  assert.match(html, /class="relative overflow-hidden w-full min-w-0"/u);
  assert.match(html, /border-radius:32px/u);
  assert.match(layerTag(html, "body"), /blur\(24px\)/u);
  assert.match(layerTag(html, "body"), /border-radius:18px/u);
  assert.match(layerTag(html, "body"), /background-color:#102012/u);
  assert.match(layerTag(html, "rim"), /padding:14px/u);
  assert.match(layerTag(html, "rim"), /blur\(3px\)/u);
  assert.match(layerTag(html, "rim"), /mask-composite:exclude/u);
  assert.match(layerTag(html, "rim"), /-webkit-mask-composite:xor/u);
  assert.match(html, /data-glass-content="true"[^>]*padding:24px/u);
  assert.match(render({ radius: 8, rimWidth: 3 }), /border-radius:6px/u);
  assert.match(render({ rimWidth: 3 }), /data-glass-content="true"[^>]*padding:20px/u);
});

test("Optional border, shadow, and specular effects can be disabled without losing content or the rim", () => {
  const html = render({ border: false, shadow: false, specular: false, interactive: false });
  assert.doesNotMatch(html.match(/^<div[^>]*>/u)?.[0] ?? "", /box-shadow/u);
  for (const layer of ["border", "specular", "sweep"]) assert.equal(layerTag(html, layer), undefined);
  assert.ok(layerTag(html, "body") && layerTag(html, "rim") && layerTag(html, "chromatic-rim"));
  assert.ok(html.includes("Document summary"));
  assert.doesNotMatch(html, /will-change:transform/u);
});

test("Zero refraction preserves the frosted body and sharp fallback rim", () => {
  const html = render({ refraction: 0 });
  assert.ok(layerTag(html, "body") && layerTag(html, "rim"));
  assert.doesNotMatch(html, /<svg|feDisplacementMap|url\(#/u);
});

test("Glass starts at rest without hiding server-rendered content or assuming a motion preference", () => {
  for (const interactive of [true, false]) {
    const html = render({ interactive }, element("p", null, "Readable without JavaScript"));
    const rootTag = html.match(/^<div[^>]*>/u)?.[0] ?? "";
    assert.match(rootTag, /transform:none/u);
    assert.doesNotMatch(rootTag, /opacity:0|visibility:hidden/u);
    assert.ok(html.includes("Readable without JavaScript"));
  }
});

test("Motion follows the device by default but accepts an explicit local on/off choice", () => {
  assert.match(render(), /data-glass-motion="off"/u);
  assert.match(render({ motionEnabled: true }), /data-glass-motion="on"/u);
  assert.match(render({ motionEnabled: false }), /data-glass-motion="off"/u);
  assert.match(render({ hoverLift: 6 }), /transform:none/u);
});

test("Text children remain escaped; the component does not inject demo copy or backgrounds", () => {
  const html = render({}, '<script>alert("x")</script>');
  assert.match(html, /&lt;script&gt;/u);
  assert.doesNotMatch(html, /<script|Liquid Glass|#7c3aed|#ec4899|#f59e0b|h-screen/u);
});
