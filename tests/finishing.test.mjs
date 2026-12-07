import assert from "node:assert/strict";
import { access, readFile, readdir } from "node:fs/promises";
import { test } from "node:test";
import ts from "typescript";

const root = new URL("../", import.meta.url);
const source = (path) => readFile(new URL(path, root), "utf8");
async function sourceURL(path, aliases = {}) {
  let { outputText } = ts.transpileModule(await source(path), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
  for (const [name, value] of Object.entries(aliases)) outputText = outputText.replaceAll(JSON.stringify(name), JSON.stringify(value));
  return `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`;
}
const { siteContent, navigationLinks } = await import(await sourceURL("data/content.ts", { "@/data/journal": await sourceURL("data/journal.ts") }));
const { getProjectCover } = await import(await sourceURL("lib/project-cover.ts"));

test("Security headers harden every route without disabling the site's native outbound links", async () => {
  const { default: config } = await import(await sourceURL("next.config.ts"));
  assert.equal(config.poweredByHeader, false);
  const rules = await config.headers();
  assert.equal(rules[0].source, "/:path*");
  const headers = Object.fromEntries(rules[0].headers.map(({ key, value }) => [key, value]));
  assert.equal(headers["X-Content-Type-Options"], "nosniff");
  assert.equal(headers["X-Frame-Options"], "DENY");
  assert.match(headers["Content-Security-Policy"], /frame-ancestors 'none'/u);
  assert.match(headers["Content-Security-Policy"], /object-src 'none'/u);
  assert.match(headers["Permissions-Policy"], /camera=\(\), microphone=\(\), geolocation=\(\)/u);
});

test("Every approved content destination is HTTPS or a real local page/file, never a placeholder", async () => {
  const routes = new Set(["/", "/contact", "/projects", "/journal", ...siteContent.projects.map((project) => `/projects/${project.slug}`)]);
  const destinations = [
    ...navigationLinks.map((link) => link.href),
    ...["github", "linkedin", "instagram"].map((key) => siteContent.profile[key]),
    ...siteContent.projects.flatMap((project) => [project.githubUrl, project.liveUrl, getProjectCover(project).src, ...project.screenshots]),
    ...siteContent.milestones.flatMap((item) => [item.credentialUrl, item.imageUrl]),
    ...siteContent.certifications.flatMap((item) => [item.credentialUrl, item.imageUrl, item.logoUrl]),
    siteContent.profile.avatarUrl,
    ...siteContent.journalArticles.flatMap((item) => [item.documentUrl, item.relatedProject ? `/projects/${item.relatedProject.slug}` : undefined]),
  ].filter(Boolean);
  for (const href of destinations) {
    assert.notEqual(href, "#");
    if (href.startsWith("/")) {
      assert.ok(!href.startsWith("//"));
      if (!routes.has(href)) await access(new URL(`public${href}`, root));
    } else {
      const url = new URL(href);
      assert.equal(url.protocol, "https:");
      assert.equal(url.username, "");
      assert.equal(url.password, "");
    }
  }
});

test("Reduced motion reaches the global scroll/Framer boundary, canvas, and native carousel controls", async () => {
  const provider = await source("components/SmoothScrollProvider.tsx");
  assert.match(provider, /<MotionConfig reducedMotion="user">/u);
  assert.match(provider, /respectReducedMotion: true/u);
  const gaze = await source("components/ui/ElectricGaze.tsx");
  assert.match(gaze, /!reducedMotion\.matches/u);
  assert.match(gaze, /const staticFrame = reducedMotion\.matches/u);
  assert.match(gaze, /const time = staticFrame \? 0 : t/u);
  assert.match(gaze, /reducedMotion\.removeEventListener\("change", restart\)/u);
  for (const path of ["components/sections/MilestonesSection.tsx", "components/ui/offer-carousel.tsx", "components/ui/ScrollToTop.tsx"]) assert.match(await source(path), /prefers-reduced-motion: reduce/u);
  assert.match(await source("components/ui/OpeningIntro.tsx"), /duration: reducedMotion \? 0 : 2/u);
});

test("No-JavaScript fallback removes the blocking intro and exposes mobile navigation and Home content", async () => {
  const opening = await source("components/sections/OpeningHero.tsx");
  assert.match(opening, /<noscript>[\s\S]*\[data-opening-intro\] \{ display: none !important;/u);
  assert.match(opening, /\[data-hero-reveal\] > \* \{ opacity: 1 !important; transform: none !important;/u);
  const navbar = await source("components/layout/Navbar.tsx");
  assert.match(navbar, /<noscript>[\s\S]*navigationLinks\.map/u);
});

test("Runtime sources have no decorative divider comments, debug statements, or unsafe HTML evaluation", async () => {
  async function walk(directory) {
    const files = [];
    for (const entry of await readdir(new URL(directory, root), { withFileTypes: true })) {
      const path = `${directory}/${entry.name}`;
      if (entry.isDirectory()) files.push(...await walk(path));
      else if (/\.(?:ts|tsx|css)$/u.test(path)) files.push(path);
    }
    return files;
  }
  for (const path of (await Promise.all(["app", "components", "lib", "data"].map(walk))).flat()) {
    const text = await source(path);
    assert.doesNotMatch(text, /(?:\/\/|\/\*|\{\/\*)\s*[─━═]{2,}/u, path);
    assert.doesNotMatch(text, /\bconsole\.(?:log|debug)\(|\bdebugger\s*;|dangerouslySetInnerHTML|\beval\(|new Function\(/u, path);
    assert.doesNotMatch(text, /NEXT_PUBLIC_[A-Z_]*(?:SECRET|TOKEN|PASSWORD)/u, path);
  }
});
