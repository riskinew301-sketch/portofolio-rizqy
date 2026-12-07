import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

const root = new URL("../", import.meta.url);
const externals = Object.fromEntries([
  "react", "react/jsx-runtime", "lucide-react", "framer-motion", "clsx", "tailwind-merge",
].map((name) => [name, import.meta.resolve(name)]));
for (const name of ["next/link", "next/image", "next/navigation"]) {
  externals[name] = import.meta.resolve(`${name}.js`);
}
// Native Node ESM does not unwrap Next's CommonJS image default like the bundler does.
externals["next/image"] = `data:text/javascript;base64,${Buffer.from(
  `import image from ${JSON.stringify(externals["next/image"])}; export default image.default ?? image;`,
).toString("base64")}`;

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

const contentURL = await sourceURL("data/content.ts", {
  "@/data/journal": await sourceURL("data/journal.ts"),
});
const { siteContent } = await import(contentURL);
const coverURL = await sourceURL("lib/project-cover.ts");
const { getProjectCover } = await import(coverURL);
const storyURL = await sourceURL("lib/case-study.ts");
const { parseCaseStudySections } = await import(storyURL);
const { default: ProjectDetail, generateStaticParams } = await import(await sourceURL("app/projects/[slug]/page.tsx", {
  "@/data/content": contentURL,
  "@/lib/project-cover": coverURL,
  "@/lib/case-study": storyURL,
  "@/components/ui/BrandIcons": await sourceURL("components/ui/BrandIcons.tsx"),
}));
const carouselURL = await sourceURL("components/ui/offer-carousel.tsx", {
  "@/lib/utils": await sourceURL("lib/utils.ts"),
  "@/lib/use-hydrated": await sourceURL("lib/use-hydrated.ts"),
  "@/data/content": contentURL,
});
const { FeaturedProjectsSection } = await import(await sourceURL("components/sections/FeaturedProjectsSection.tsx", {
  "@/data/content": contentURL,
  "@/lib/project-cover": coverURL,
  "@/components/ui/offer-carousel": carouselURL,
}));
const slug = "bot-wa-stiker-audio";
const project = siteContent.projects.find((item) => item.slug === slug);

test("JogjaGems archive and case-study live links use the custom domain", async () => {
  const jogjagems = siteContent.projects.find((item) => item.slug === "pariwisata-diy");
  assert.ok(jogjagems);
  assert.equal(jogjagems.liveUrl, "https://jogjagems.my.id");
  const { ProjectCard } = await import(await sourceURL("components/ui/ProjectCard.tsx", {
    "@/lib/project-cover": coverURL,
    "@/components/ui/BrandIcons": await sourceURL("components/ui/BrandIcons.tsx"),
    "./project-card.module.css": `data:text/javascript,${encodeURIComponent("export default {};")}`,
  }));
  const archiveCard = renderToStaticMarkup(createElement(ProjectCard, { project: jogjagems }));
  const detail = renderToStaticMarkup(await ProjectDetail({ params: Promise.resolve({ slug: jogjagems.slug }) }));
  for (const html of [archiveCard, detail]) {
    assert.ok(html.includes(`href="${jogjagems.liveUrl}" target="_blank" rel="noopener noreferrer"`));
    assert.doesNotMatch(html, /https:\/\/jogjagems\.onrender\.com/u);
  }
});

test("The new bot is a unique project while the previous projects retain their order", () => {
  assert.ok(project);
  const slugs = siteContent.projects.map((item) => item.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  assert.deepEqual(slugs.filter((item) => item !== slug), ["pariwisata-diy", "laba-pintar", "bk-service-web", "gudang-meme"]);
  assert.equal(project.category, "Automation / WhatsApp Bot");
  assert.equal(project.githubUrl, "https://github.com/riskinew301-sketch/bot-wa-stiker-audio");
  assert.equal(project.liveUrl, undefined);
  assert.deepEqual(project.screenshots, []);
  for (const technology of ["Node.js", "FFmpeg", "Baileys", "Express 5", "Ogg/Opus"]) {
    assert.ok(project.techStack.includes(technology));
  }
});

test("Bot case study preserves commands and compatibility caveats without private local data", () => {
  const sections = parseCaseStudySections(project.fullDescription);
  assert.equal(sections.length, 6);
  assert.ok(sections.every((section) => section.title && section.blocks.length));
  for (const command of ["!sticker", "!soundsticker", "!soundsticker custom", "!cancel"]) {
    assert.ok(project.fullDescription.includes(command));
  }
  assert.match(project.fullDescription, /nonresmi/u);
  assert.match(project.fullDescription, /belum dijamin lintas perangkat/u);
  assert.doesNotMatch(JSON.stringify(project), /[A-Z]:\\|Telegram Desktop|auth-relink|creds\.json|BEGIN PRIVATE KEY/iu);
});

test("Static case-study params include the bot and unknown projects retain the 404 behavior", async () => {
  assert.deepEqual(await generateStaticParams(), siteContent.projects.map((item) => ({ slug: item.slug })));
  await assert.rejects(ProjectDetail({ params: Promise.resolve({ slug: "no-such-project" }) }), /404/u);
});

test("The real bot detail renders its cover, repository, contents, and previous-project navigation", async () => {
  const html = renderToStaticMarkup(await ProjectDetail({ params: Promise.resolve({ slug }) }));
  assert.match(html, /data-case-study="bot-wa-stiker-audio"/u);
  assert.equal((html.match(/<h1\b/gu) ?? []).length, 1);
  assert.match(html, />Bot WA Stiker Audio<\/h1>/u);
  assert.ok(html.includes(`href="${project.githubUrl}" target="_blank" rel="noopener noreferrer"`));
  const coverImage = html.match(/<img\b[^>]*alt="Cover proyek Bot WA Stiker Audio"[^>]*>/u)?.[0] ?? "";
  const imageSrc = coverImage.match(/\bsrc="([^"]+)"/u)?.[1];
  assert.ok(imageSrc);
  const imageURL = new URL(imageSrc.replaceAll("&amp;", "&"), "http://localhost");
  assert.equal(imageURL.pathname === "/_next/image" ? imageURL.searchParams.get("url") : imageURL.pathname, project.coverImage);
  assert.match(html, /<a\b(?=[^>]*href="\/projects\/gudang-meme")(?=[^>]*rel="prev")[^>]*>/u);
  assert.doesNotMatch(html, /Live Website \/ Demo|rel="next"/u);
  for (const [index] of parseCaseStudySections(project.fullDescription).entries()) {
    assert.ok(html.includes(`href="#story-section-${index}"`));
    assert.ok(html.includes(`id="story-section-${index}"`));
  }
});

test("The real Home carousel links to the bot using its supplied cover rather than a stock fallback", () => {
  const html = renderToStaticMarkup(createElement(FeaturedProjectsSection));
  const card = html.match(/<a\b[^>]*href="\/projects\/bot-wa-stiker-audio"[\s\S]*?<\/a>/u)?.[0];
  assert.ok(card);
  assert.ok(card.includes(`src="${project.coverImage}"`));
  assert.ok(card.includes(project.title));
  assert.ok(card.includes(project.category));
  assert.doesNotMatch(card, /images\.unsplash\.com/u);
});

test("Home and every case study use the same configured project covers and approved navigation destinations", async () => {
  const home = renderToStaticMarkup(createElement(FeaturedProjectsSection));
  for (const item of siteContent.projects) {
    const card = home.match(new RegExp(`<a\\b[^>]*href="/projects/${item.slug}"[\\s\\S]*?</a>`, "u"))?.[0];
    assert.ok(card);
    assert.ok(card.includes(`src="${item.coverImage.replaceAll("&", "&amp;")}"`));
    const html = renderToStaticMarkup(await ProjectDetail({ params: Promise.resolve({ slug: item.slug }) }));
    for (const href of [item.githubUrl, item.liveUrl].filter(Boolean)) assert.ok(html.includes(`href="${href.replaceAll("&", "&amp;")}" target="_blank" rel="noopener noreferrer"`));
    assert.ok(html.includes('href="/projects"'));
  }
});

test("Bot cover uses the supplied local WebP shared by archive and detail", async () => {
  assert.equal(project.coverImage, "/projects/bot-wa-stiker-audio-cover.webp");
  assert.deepEqual(getProjectCover(project), { src: project.coverImage, contain: false });
  const image = await readFile(new URL(`public${project.coverImage}`, root));
  assert.equal(image.toString("ascii", 0, 4), "RIFF");
  assert.equal(image.toString("ascii", 8, 12), "WEBP");
  assert.equal(image.readUInt32LE(4) + 8, image.length);
  assert.ok(image.length > 0 && image.length < 512 * 1024);
});
