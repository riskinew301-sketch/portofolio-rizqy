import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

const root = new URL("../", import.meta.url);
const source = await readFile(new URL("components/ui/filter-pills.tsx", root), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
});
const cssModule = `data:text/javascript,${encodeURIComponent('export default { group: "filter-group", pill: "filter-pill", label: "filter-label", count: "filter-count" };')}`;
const runnable = outputText
  .replaceAll('"react/jsx-runtime"', JSON.stringify(import.meta.resolve("react/jsx-runtime")))
  .replaceAll('"./filter-pills.module.css"', JSON.stringify(cssModule));
const { FilterPills } = await import(`data:text/javascript;base64,${Buffer.from(runnable).toString("base64")}`);
const options = [
  { value: "ALL", label: "Semua", count: 4 },
  { value: "SaaS", label: "SaaS", count: 2 },
  { value: "Client Project", label: "Client", count: 1 },
  { value: "Group Project", label: "Team", count: 1 },
];
const props = { options, value: "ALL", onValueChange: () => {}, label: "Filter kategori proyek", controls: "project-results" };
const render = (overrides = {}) => renderToStaticMarkup(createElement(FilterPills, { ...props, ...overrides }));

test("Filter pills render a named button group with counts and exactly one selected option", () => {
  const html = render();
  assert.match(html, /^<div role="group" aria-label="Filter kategori proyek"/u);
  assert.equal((html.match(/<button\b/gu) ?? []).length, 4);
  assert.equal((html.match(/type="button"/gu) ?? []).length, 4);
  assert.equal((html.match(/aria-controls="project-results"/gu) ?? []).length, 4);
  assert.equal((html.match(/aria-pressed="true"/gu) ?? []).length, 1);
  assert.match(html, /value="ALL"[^>]*aria-pressed="true"/u);
  for (const option of options) {
    assert.ok(html.includes(`<span class="filter-label">${option.label}</span><span class="filter-count">${option.count}</span>`));
  }
  assert.doesNotMatch(html, /role="tab"|<a\b|tabindex=/u);
});

test("Only clicking changes the controlled filter value; hover and focus never select a category", () => {
  const changes = [];
  const tree = FilterPills({ ...props, onValueChange: (value) => changes.push(value) });
  const buttons = tree.props.children;
  assert.equal(buttons[0].props["aria-pressed"], true);
  assert.equal(buttons[1].props["aria-pressed"], false);
  assert.equal(buttons[1].props.onPointerEnter, undefined);
  assert.equal(buttons[1].props.onFocus, undefined);
  buttons[1].props.onClick();
  assert.deepEqual(changes, ["SaaS"]);
  assert.equal(buttons[0].props["aria-pressed"], true);

  const updated = render({ value: "SaaS" });
  assert.match(updated, /value="SaaS"[^>]*aria-pressed="true"/u);
  assert.equal((updated.match(/aria-pressed="true"/gu) ?? []).length, 1);
});

test("Filter pills support disabled hydration state, empty options, and zero counts", () => {
  assert.equal((render({ disabled: true }).match(/disabled=""/gu) ?? []).length, 4);
  assert.doesNotMatch(render(), /disabled=/u);
  assert.doesNotMatch(render({ options: [] }), /<button\b/u);
  const empty = render({ options: [{ value: "ALL", label: "Semua", count: 0 }] });
  assert.match(empty, /class="filter-count">0<\/span>/u);
});

test("Filter pill labels remain escaped text", () => {
  const html = render({ options: [{ value: "ALL", label: '<img src=x onerror="alert(1)">', count: 1 }] });
  assert.match(html, /&lt;img/u);
  assert.doesNotMatch(html, /<img\b/u);
});

test("Independent neon selection and hover/focus highlights wrap safely and respect reduced motion", async () => {
  const css = await readFile(new URL("components/ui/filter-pills.module.css", root), "utf8");
  assert.match(css, /\.pill\[aria-pressed="true"\]::before/u);
  assert.match(css, /\.pill:hover:not\(:disabled\)::before/u);
  assert.match(css, /\.pill:focus-visible:not\(:disabled\)::before/u);
  assert.match(css, /\.pill:active:not\(:disabled\)::before/u);
  assert.match(css, /@media \(hover: hover\) and \(pointer: fine\)/u);
  assert.match(css, /background: color-mix\(in srgb, var\(--accent-neon\) 62%, #18181b\)/u);
  assert.match(css, /\.pill\[aria-pressed="true"\]::before[\s\S]*background: var\(--accent-neon\)/u);
  assert.match(css, /background-color 220ms ease/u);
  assert.match(css, /opacity 220ms ease/u);
  assert.match(css, /transform 280ms/u);
  assert.match(css, /flex-wrap: wrap/u);
  assert.match(css, /min-height: 2\.75rem/u);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*transition: none/u);
});

test("Both archive pages use the same filter pills without changing their selection handlers", async () => {
  for (const [path, handler, controls] of [
    ["app/projects/page.tsx", "setSelectedCategory", "project-results"],
    ["app/journal/JournalArchive.tsx", "setCategory", "journal-results"],
  ]) {
    const page = await readFile(new URL(path, root), "utf8");
    assert.match(page, /import \{ FilterPills \} from "@\/components\/ui\/filter-pills"/u);
    assert.ok(page.includes(`onValueChange={${handler}}`));
    assert.ok(page.includes(`controls="${controls}"`));
    assert.match(page, /<FilterPills\b[^>]*disabled=\{!hydrated\}/u);
  }
});
