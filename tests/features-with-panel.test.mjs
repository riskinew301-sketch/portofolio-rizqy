import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createElement as element } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

const root = new URL("../", import.meta.url);
const externalImports = Object.fromEntries([
  "react", "react/jsx-runtime", "motion/react", "lucide-react", "clsx", "tailwind-merge",
].map((name) => [name, import.meta.resolve(name)]));

async function sourceURL(relative, aliases = {}) {
  let source = await readFile(new URL(relative, root), "utf8");
  // Responsive CSS is verified in browser tests, not by the server renderer.
  source = source.replace('import styles from "./features-with-panel.module.css";', 'const styles = { desktopPanel: "desktop-panel" };');
  let code = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText;
  for (const [specifier, target] of Object.entries({ ...externalImports, ...aliases })) {
    code = code.replaceAll(JSON.stringify(specifier), JSON.stringify(target));
  }
  return `data:text/javascript;base64,${Buffer.from(code).toString("base64")}`;
}

const utilsURL = await sourceURL("lib/utils.ts");
const cardURL = await sourceURL("components/ui/card.tsx", { "@/lib/utils": utilsURL });
const { default: FeaturesWithPanel } = await import(await sourceURL("components/ui/features-with-panel.tsx", {
  "@/lib/utils": utilsURL,
  "@/components/ui/card": cardURL,
}));
const card = await import(cardURL);
const { journalArticles: articles } = await import(await sourceURL("data/journal.ts"));
const items = articles.map((article) => ({
  id: article.slug,
  title: article.title,
  description: article.category,
  content: element("p", { "data-example": article.slug }, article.excerpt),
}));
const render = (props = {}) => renderToStaticMarkup(element(FeaturesWithPanel, { items, label: "Daftar catatan", heading: "Pilih catatan.", ...props }));

test("The reusable panel renders the real three Journal selectors with one active item", () => {
  const html = render();
  assert.equal((html.match(/data-feature-trigger=/gu) ?? []).length, 3);
  assert.equal((html.match(/aria-expanded="true"/gu) ?? []).length, 1);
  assert.equal((html.match(/aria-expanded="false"/gu) ?? []).length, 2);
  for (const item of items) assert.ok(html.includes(`data-feature-trigger="${item.id}"`));
  assert.match(html, /Pilih catatan\./u);
});

test("Empty item lists render safely without a broken panel", () => {
  assert.equal(render({ items: [] }), "");
});

test("Responsive copies have unique IDs and every control points to an existing region", () => {
  const html = render();
  const ids = [...html.matchAll(/\sid="([^"]+)"/gu)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length);
  const controls = [...html.matchAll(/aria-controls="([^"]+)"/gu)].flatMap((match) => match[1].split(" "));
  const labelledBy = [...html.matchAll(/aria-labelledby="([^"]+)"/gu)].map((match) => match[1]);
  for (const id of [...controls, ...labelledBy]) assert.ok(ids.includes(id), `Missing aria target: ${id}`);
});

test("Only the selected article is exposed in desktop and mobile content slots", () => {
  const html = render();
  assert.equal((html.match(new RegExp(`data-feature-content="${items[0].id}"`, "gu")) ?? []).length, 2);
  assert.equal((html.match(/data-feature-content=/gu) ?? []).length, 2);
  assert.ok(!html.includes(`data-feature-content="${items[1].id}"`));
  assert.ok(!html.includes(`data-feature-content="${items[2].id}"`));
});

test("A filtered list safely starts with its first matching slug, not an old array index", () => {
  const html = render({ items: [items[2]] });
  assert.equal((html.match(/aria-expanded="true"/gu) ?? []).length, 1);
  assert.ok(html.includes(`data-example="${items[2].id}"`));
  assert.ok(!html.includes(`data-feature-size-content="${items[0].id}"`));
});

test("The desktop frame measures summaries in one hidden, inert grid rather than cropping text", () => {
  const html = render();
  const frame = html.match(/<div[^>]*data-feature-frame="true"[^>]*>/u)?.[0];
  assert.ok(frame);
  assert.match(frame, /class="[^"]*relative/u);
  assert.match(html, /<div[^>]*data-feature-size-layer="true"[^>]*aria-hidden="true"[^>]*inert=""[^>]*class="[^"]*invisible grid/u);
  for (const item of items) assert.ok(html.includes(`data-feature-size-content="${item.id}"`));
  assert.equal((html.match(/data-feature-size-content=/gu) ?? []).length, items.length);
  assert.doesNotMatch(html, /aspect-4\/3|aspect-\[4\/3\]/u);
});

test("Transitions match the supplied 0.35s wait-mode animation without spring resizing", async () => {
  const source = await readFile(new URL("components/ui/features-with-panel.tsx", root), "utf8");
  assert.match(source, /<AnimatePresence initial=\{false\} mode="wait">/u);
  assert.match(source, /duration:\s*0\.35,\s*ease:\s*\[0\.4,\s*0,\s*0\.2,\s*1\]/u);
  assert.equal((source.match(/transition=\{reducedMotion \? \{ duration: 0 \} : PANEL_TRANSITION\}/gu) ?? []).length, 2);
  assert.match(source, /initial=\{\{ opacity: 0, y: reducedMotion \? 0 : 12, scale: reducedMotion \? 1 : 0\.98 \}\}/u);
  assert.match(source, /exit=\{\{ opacity: 0, y: reducedMotion \? 0 : -8, scale: reducedMotion \? 1 : 0\.98 \}\}/u);
  assert.match(source, /className="absolute inset-0/u);
  assert.doesNotMatch(source, /mode="popLayout"|layout="size"|type:\s*"spring"|setHasEntered/u);
  assert.match(source, /transition-colors duration-200/u);
});

test("Plain string content is escaped as text and never interpreted as HTML or a media URL", () => {
  const html = render({ items: [{ id: "text", title: "Text", content: '<script>alert("x")</script>' }] });
  assert.match(html, /&lt;script&gt;/u);
  assert.doesNotMatch(html, /<script|<img|<video/u);
});

test("Disabled selectors remain disabled before hydration", () => {
  const html = render({ disabled: true, items: [{ ...items[0], content: "Text" }] });
  assert.match(html, /<button[^>]*disabled=""/u);
});

test("All supplied Card primitives render semantic elements and allow class overrides", () => {
  const html = renderToStaticMarkup(element(card.Card, { className: "rounded-3xl" },
    element(card.CardHeader, null, element(card.CardTitle, null, "Heading"), element(card.CardDescription, null, "Description")),
    element(card.CardContent, null, "Content"),
    element(card.CardFooter, null, "Footer"),
  ));
  assert.match(html, /<h3[^>]*>Heading<\/h3>/u);
  assert.match(html, /rounded-3xl/u);
  assert.doesNotMatch(html, /rounded-lg/u);
  assert.match(html, /bg-card text-card-foreground/u);
});

test("shadcn configuration maps to the existing UI directory and Tailwind v4 stylesheet", async () => {
  const config = JSON.parse(await readFile(new URL("components.json", root), "utf8"));
  assert.equal(config.tsx, true);
  assert.equal(config.rsc, true);
  assert.equal(config.aliases.ui, "@/components/ui");
  assert.equal(config.aliases.utils, "@/lib/utils");
  assert.equal(config.tailwind.config, "");
  assert.equal(config.tailwind.css, "app/globals.css");
  const css = await readFile(new URL(config.tailwind.css, root), "utf8");
  assert.match(css, /--color-card:\s*#18181b/u);
  assert.match(css, /--color-card-foreground:\s*#f4f4f5/u);
});
