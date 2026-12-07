import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createElement as element } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

const root = new URL("../", import.meta.url);
const externals = Object.fromEntries([
  "react", "react/jsx-runtime", "framer-motion", "lucide-react", "clsx", "tailwind-merge", "class-variance-authority", "gsap",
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

const utilsURL = await sourceURL("lib/utils.ts");
const badgeURL = await sourceURL("components/ui/badge.tsx", { "@/lib/utils": utilsURL });
const hydratedURL = await sourceURL("lib/use-hydrated.ts");
const workflowURL = await sourceURL("components/ui/workflow-builder-card.tsx", {
  "@/lib/utils": utilsURL,
  "@/lib/use-hydrated": hydratedURL,
  "@/lib/use-prefers-reduced-motion": await sourceURL("lib/use-prefers-reduced-motion.ts"),
  "@/components/ui/card": await sourceURL("components/ui/card.tsx", { "@/lib/utils": utilsURL }),
  "@/components/ui/badge": badgeURL,
});
const { WorkflowBuilderCard } = await import(workflowURL);
const { Badge } = await import(badgeURL);
const contentURL = await sourceURL("data/content.ts", { "@/data/journal": await sourceURL("data/journal.ts") });
const { siteContent, uiContent } = await import(contentURL);
const boxyStylesURL = `data:text/javascript,${encodeURIComponent('export default new Proxy({}, { get: (_, key) => String(key) });')}`;
const boxyURL = await sourceURL("components/ui/boxy-app-icons.tsx", {
  "@/lib/utils": utilsURL,
  "@/components/ui/BrandIcons": await sourceURL("components/ui/BrandIcons.tsx"),
  "./boxy-app-icons.module.css": boxyStylesURL,
});
const { default: ContactPage } = await import(await sourceURL("app/contact/page.tsx", {
  "@/data/content": contentURL,
  "@/lib/use-hydrated": hydratedURL,
  "@/components/ui/workflow-builder-card": workflowURL,
  "@/components/ui/boxy-app-icons": boxyURL,
  "@/components/ui/pixel-headline": await sourceURL("components/ui/pixel-headline.tsx", {
    "@/lib/utils": utilsURL,
    "@/lib/pixel-headline": await sourceURL("lib/pixel-headline.ts", { "@/data/pixel-font": await sourceURL("data/pixel-font.ts") }),
  }),
}));

const props = {
  eyebrow: "DIRECT ACCESS & INFO",
  title: siteContent.profile.email,
  titleLabel: "EMAIL",
  titleHref: `mailto:${siteContent.profile.email}`,
  description: "Diskusi proyek dan kolaborasi.",
  tags: ["Fullstack", "Jaringan", "Kolaborasi"],
  details: [{ label: "LOCATION", value: siteContent.profile.location }, { label: "RESPONSE WINDOW", value: "24 Jam" }],
  detailLabel: "Detail kontak",
};
const render = (overrides = {}) => renderToStaticMarkup(element(WorkflowBuilderCard, { ...props, ...overrides }));

test("Image-free workflow card keeps the real email visible and starts collapsed at rest", () => {
  const html = render();
  assert.match(html, /role="article"/u);
  assert.match(html, /data-expanded="false"/u);
  assert.match(html, /data-motion="reduced"/u);
  assert.ok(html.includes(`href="mailto:${siteContent.profile.email}"`));
  assert.match(html, /aria-expanded="false"/u);
  assert.match(html, /aria-label="Buka detail kontak"/u);
  assert.match(html, /<button\b[^>]*disabled=""/u);
  assert.doesNotMatch(html, /<img\b|<picture\b|<iframe\b|Active|Inactive|days ago|More options/u);
});

test("Disclosure and article IDs remain unique and point to real elements across cards", () => {
  const html = renderToStaticMarkup(element("div", null, element(WorkflowBuilderCard, props), element(WorkflowBuilderCard, props)));
  const ids = [...html.matchAll(/\sid="([^"]+)"/gu)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length);
  const targets = [...html.matchAll(/aria-(?:controls|labelledby)="([^"]+)"/gu)].map((match) => match[1]);
  assert.equal(targets.length, 4);
  for (const id of targets) assert.ok(ids.includes(id));
  assert.equal((html.match(/inert=""/gu) ?? []).length, 2);
});

test("Without JavaScript the original location, response window, description, and tags remain readable", () => {
  const html = render();
  const fallback = html.match(/<noscript>([\s\S]*?)<\/noscript>/u)?.[1] ?? "";
  for (const text of [props.description, ...props.tags, "LOCATION", "RESPONSE WINDOW", "24 Jam", siteContent.profile.location]) {
    assert.ok(fallback.includes(text));
  }
  assert.match(fallback, /<dl\b/u);
  assert.equal((fallback.match(/<dt\b/gu) ?? []).length, 2);
  assert.doesNotMatch(fallback, /aria-hidden|inert=|display:none/u);
});

test("Workflow content is escaped and the reusable shell accepts empty optional sections", () => {
  const html = render({ title: "<script>alert(1)</script>", tags: ["<img src=x>"], details: [], titleLabel: undefined, titleHref: undefined });
  assert.match(html, /&lt;script&gt;/u);
  assert.match(html, /&lt;img/u);
  assert.doesNotMatch(html, /<script\b|<img\b|href="mailto:/u);
  const empty = render({ tags: [], details: [] });
  assert.doesNotMatch(empty, /undefined|null/u);
});

test("Badge primitives use the existing theme variants and accept a class override", () => {
  for (const variant of ["default", "secondary", "destructive", "outline"]) {
    const html = renderToStaticMarkup(element(Badge, { variant, className: "text-[10px]", "data-tag": "true" }, "Jaringan"));
    assert.match(html, /^<span\b/u);
    assert.match(html, /text-\[10px\]/u);
    assert.match(html, /data-tag="true"/u);
    assert.match(html, />Jaringan<\/span>$/u);
  }
});

test("The real Contact page preserves copy, mailto, social destinations, and the user's simplified response wording", () => {
  const html = renderToStaticMarkup(element(ContactPage));
  assert.equal((html.match(/data-workflow-card=""/gu) ?? []).length, 1);
  assert.ok(html.includes(uiContent.contact.copy));
  assert.equal((html.match(/role="status"/gu) ?? []).length, 1);
  for (const name of ["github", "linkedin", "instagram"]) {
    assert.ok(html.includes(`href="${siteContent.profile[name].replaceAll("&", "&amp;")}" target="_blank" rel="noopener noreferrer"`));
  }
  assert.match(html, /EMAIL &amp; VERIFIED SOCIAL PROFILES/u);
  assert.match(html, /<div class="[^"]*text-neon"><span>COMMUNICATION CHANNEL<\/span><\/div>/u);
  assert.match(html, /Initiate Connection/u);
  assert.match(html, />24 Jam<\/dd>/u);
  assert.doesNotMatch(html, /Hari Kerja|GMT\+7|PRIMARY EMAIL|BASE LOCATION|web3forms|<form\b|<img\b/iu);
});
