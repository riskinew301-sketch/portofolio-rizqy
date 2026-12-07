import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

const root = new URL("../", import.meta.url);

test("The route wrapper preserves the first-visit Home intro and leaves the shared shell outside it", async () => {
  const [source, layout] = await Promise.all([
    readFile(new URL("components/layout/PageTransition.tsx", root), "utf8"),
    readFile(new URL("app/layout.tsx", root), "utf8"),
  ]);
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
    },
  });
  const reactRuntimeURL = JSON.stringify(import.meta.resolve("react/jsx-runtime"));
  const renderForPath = async (pathname) => {
    const navigationStub = `data:text/javascript,export%20function%20usePathname()%7Breturn%20${encodeURIComponent(JSON.stringify(pathname))}%7D`;
    const runnable = outputText
      .replaceAll('"react"', JSON.stringify(import.meta.resolve("react")))
      .replaceAll('"react/jsx-runtime"', reactRuntimeURL)
      .replaceAll('"next/navigation"', JSON.stringify(navigationStub));
    const moduleURL = `data:text/javascript;base64,${Buffer.from(runnable).toString("base64")}`;
    const { PageTransition } = await import(moduleURL);
    return renderToStaticMarkup(createElement(PageTransition, null, createElement("h1", null, "Page title")));
  };
  const homeHtml = await renderForPath("/");
  const contactHtml = await renderForPath("/contact");

  assert.equal(homeHtml, '<div data-page-transition="/"><h1>Page title</h1></div>');
  assert.equal(contactHtml, '<div class="page-route-enter" data-page-transition="/contact"><h1>Page title</h1></div><div aria-hidden="true" class="page-transition-curtain" data-page-transition-curtain="/contact"></div>');
  assert.match(source, /key=\{pathname\}/u);
  assert.match(source, /const shouldAnimate = pathname !== "\/" \|\| hasNavigated/u);
  assert.match(source, /previousPathname\.current = pathname;\s*setHasNavigated\(true\)/u);
  assert.match(source, /data-page-transition-curtain=\{pathname\}/u);
  assert.match(layout, /import \{ PageTransition \} from "@\/components\/layout\/PageTransition"/u);
  assert.match(layout, /<main\b[^>]*>[\s\S]*<PageTransition>\{children\}<\/PageTransition>[\s\S]*<\/main>/u);
  assert.ok(layout.indexOf("<Navbar />") < layout.indexOf("<main"));
  assert.ok(layout.indexOf("<Footer />") > layout.indexOf("</main>"));
});

test("Page entry slides upward, fades in, and respects reduced-motion preferences", async () => {
  const css = await readFile(new URL("app/globals.css", root), "utf8");
  const keyframes = css.match(/@keyframes page-route-enter\s*\{([\s\S]*?)\n\}/u)?.[1] ?? "";
  const animation = css.match(/\.page-route-enter\s*\{\s*animation:\s*([^;]+);/u)?.[1];
  const curtainKeyframes = css.match(/@keyframes page-transition-curtain-up\s*\{([\s\S]*?)\n\}/u)?.[1] ?? "";
  const curtain = css.match(/\.page-transition-curtain\s*\{([\s\S]*?)\n\}/u)?.[1] ?? "";

  assert.match(keyframes, /from\s*\{[^}]*opacity:\s*0;[^}]*transform:\s*translate3d\(0, 3\.5rem, 0\) scale\(0\.985\);/u);
  assert.match(keyframes, /to\s*\{[^}]*opacity:\s*1;[^}]*transform:\s*translate3d\(0, 0, 0\) scale\(1\);/u);
  assert.match(animation ?? "", /^page-route-enter\s+850ms\s+cubic-bezier\(0\.16, 1, 0\.3, 1\) both$/u);
  assert.match(curtainKeyframes, /from\s*\{\s*transform:\s*translate3d\(0, 0, 0\);\s*\}/u);
  assert.match(curtainKeyframes, /to\s*\{\s*transform:\s*translate3d\(0, -100%, 0\);\s*\}/u);
  assert.match(curtain, /position:\s*fixed/u);
  assert.match(curtain, /z-index:\s*40/u);
  assert.match(curtain, /animation:\s*page-transition-curtain-up\s+720ms/u);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{\s*\.page-route-enter\s*\{\s*animation:\s*none;\s*\}\s*\.page-transition-curtain\s*\{\s*display:\s*none;/u);
});
