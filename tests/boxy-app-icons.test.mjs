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

const stylesURL = `data:text/javascript,${encodeURIComponent('export default new Proxy({}, { get: (_, key) => String(key) });')}`;
const { default: AppIcons } = await import(await sourceURL("components/ui/boxy-app-icons.tsx", {
  "@/lib/utils": await sourceURL("lib/utils.ts"),
  "@/components/ui/BrandIcons": await sourceURL("components/ui/BrandIcons.tsx"),
  "./boxy-app-icons.module.css": stylesURL,
}));
const { siteContent } = await import(await sourceURL("data/content.ts", { "@/data/journal": await sourceURL("data/journal.ts") }));
const { email, github, linkedin, instagram } = siteContent.profile;
const props = { email, github, linkedin, instagram };
const render = (overrides = {}) => renderToStaticMarkup(element(AppIcons, { ...props, ...overrides }));

test("The boxy contact panel renders four real, named links rather than decorative demo apps", () => {
  const html = render();
  assert.equal((html.match(/<a\b/gu) ?? []).length, 4);
  assert.equal((html.match(/data-boxy-tile=""/gu) ?? []).length, 4);
  assert.match(html, /role="group" aria-label="Email dan profil sosial"/u);
  for (const label of ["GitHub", "LinkedIn", "Instagram"]) assert.ok(html.includes(`aria-label="${label}"`));
  assert.ok(html.includes(`aria-label="Kirim email ke ${email}"`));
  assert.doesNotMatch(html, /PayPal|GitLab|Telegram|Spotify|Discord|<img\b|<image\b|<iframe\b|role="img"|tabindex="-1"/iu);
});

test("Email remains a mailto and only external profiles open safe new tabs", () => {
  const html = render();
  const anchors = [...html.matchAll(/<a\b[^>]*>/gu)].map((match) => match[0]);
  const mail = anchors.find((tag) => tag.includes('data-platform="email"'));
  assert.ok(mail.includes(`href="mailto:${email}"`));
  assert.doesNotMatch(mail, /target=|rel=|aria-describedby=/u);
  for (const [platform, destination] of Object.entries({ github, linkedin, instagram })) {
    const tag = anchors.find((value) => value.includes(`data-platform="${platform}"`));
    assert.ok(tag.includes(`href="${destination.replaceAll("&", "&amp;")}"`));
    assert.match(tag, /target="_blank" rel="noopener noreferrer"/u);
    assert.match(tag, /aria-describedby="boxy-external-/u);
  }
  assert.match(html, /Profil sosial terbuka di tab baru\./u);
});

test("Multiple panels have unique gradients and descriptions with no dangling fragment references", () => {
  const html = renderToStaticMarkup(element("div", null, element(AppIcons, props), element(AppIcons, props)));
  const ids = [...html.matchAll(/\sid="([^"]+)"/gu)].map((match) => match[1]);
  assert.equal(ids.length, 4);
  assert.equal(new Set(ids).size, ids.length);
  const references = [...html.matchAll(/url\(#([^)]+)\)|aria-describedby="([^"]+)"/gu)].map((match) => match[1] ?? match[2]);
  assert.equal(references.length, 8);
  for (const reference of references) assert.ok(ids.includes(reference));
  assert.doesNotMatch(html, /clipPath|filter=/u);
});

test("The isometric blocks include genuine brand glyphs and retain visible channel names", () => {
  const html = render();
  assert.equal((html.match(/viewBox="-53 -33 106 89"/gu) ?? []).length, 4);
  assert.equal((html.match(/<a\b[^>]*>\s*<svg/gu) ?? []).length, 4);
  assert.equal((html.match(/matrix\(\.75 -\.4375 \.75 \.4375 -48 0\)/gu) ?? []).length, 4);
  assert.equal((html.match(/<svg width="24" height="24" viewBox="0 0 24 24">/gu) ?? []).length, 4);
  for (const platform of ["email", "github", "linkedin", "instagram"]) {
    assert.ok(html.includes(`data-platform-label="${platform}"`));
  }
  assert.match(html, /stop-color="#bc1888"/u);
  assert.match(html, /stop-color="#f09433"/u);
  assert.match(html, /lucide-mail/u);
});

test("The reusable panel accepts a class override and escapes email input", () => {
  const html = render({ className: "contact-icons", email: 'person+<script>@example.com' });
  assert.match(html, /class="root contact-icons"/u);
  assert.match(html, /href="mailto:person\+&lt;script&gt;@example\.com"/u);
  assert.doesNotMatch(html, /<script\b|dangerouslySetInnerHTML/u);
});

test("Scoped interaction styles cover hover, keyboard, touch, and stationary reduced motion", async () => {
  const css = await readFile(new URL("components/ui/boxy-app-icons.module.css", root), "utf8");
  const source = await readFile(new URL("components/ui/boxy-app-icons.tsx", root), "utf8");
  assert.match(css, /@media \(hover: hover\) and \(pointer: fine\)/u);
  assert.match(css, /\.link:hover \.tile[\s\S]*?translateY\(-16px\)/u);
  assert.match(css, /\.link:is\(:focus-visible, :active\) \.tile/u);
  assert.match(css, /\.link:focus-visible \.focusRing\s*\{\s*opacity: 1/u);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.root \.link \.tile\s*\{\s*transform: none/u);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*transition: none/u);
  assert.match(css, /flex-wrap: wrap/u);
  assert.doesNotMatch(source, /useState|useEffect|onClick|onMouse|onPointer|framer-motion|next\/image/u);
});
