This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Journal content

The `/journal` archive uses the approved individual writings in `data/journal.ts`.
`data/content.ts` exposes the same records through `siteContent.journalArticles`.

- The archive is a minimal text-only list: title, category, work status, short summary, and a **Buka dokumen** link to the author's approved public Google Drive file. Links open in a new tab with `noopener noreferrer`; the destination/new-tab behavior is announced in the link's accessible name and visible helper text.
- Each document uses the zinc/charcoal `OrbitCard` in `components/ui/orbit-card.tsx`. Seven neon-green dots travel around the rounded border on hover or keyboard focus; the border warms to green. Their motion pauses during document scrolling and resumes shortly after it stops. Journal uses the same global Lenis wheel behavior as Home and Projects. Cards remain full width with natural height so summaries, achievements, case-study navigation, and document links stay readable. The moving dots use CSS motion paths rather than glass/backdrop filters, and do not intercept scrolling or links.
- `OrbitMarquee` is included as an optional reusable profile-card example; Journal deliberately keeps its three full-width document summaries in a static vertical list instead of turning them into a moving carousel. `components/ui/orbit-card-demo.tsx` is not a public route or Journal content. No images, providers, or additional dependencies are needed.
- Journal orbit motion follows the device's reduced-motion preference; it does not add animation controls or status text. Shared glass and glow components remain available elsewhere and continue respecting their own reduced-motion behavior. No preference is stored, and Windows/browser settings are not changed.
- `documentUrl` is required on each `JournalArticle`. Update the three URLs in `data/journal.ts` if file sharing changes. The site neither uploads nor mirrors the original PDFs. Check Drive viewing permissions and redact private information in a separate public copy before sharing.
- The approved structured notes, topic tags, and individual contributions remain in the content records for search/context; the page does not render full article bodies or estimate reading time for the externally hosted PDFs.
- Keep selection achievements separate from publication status. Laba Pintar was one of 500 selected papers in a selection with more than 2,000 **applicants**, according to the author; this is not a paper-submission count, rank, or journal/proceedings publication claim.
- The MobileNetV3/CLAHE article is a research plan, not completed experimental results. The VLAN article describes the author's completed Packet Tracer simulation, not a physical-device benchmark.
- Do not add unverified publication dates, metrics, private source-document paths, credentials, or original PDF files to the repository.
- Search and category filters still combine, with result counts, reset controls, and an empty state. Search covers the approved notes as well as titles, summaries, statuses, tags, and achievements. Document links are available in server-rendered HTML even before hydration; only interactive filters wait for hydration.
- The Laba Pintar case-study link remains alongside its summary. There are no numbered selectors, panel transitions, sticky details, modal readers, images, videos, or embedded documents on this route.

After editing Journal content or components, run `node --test tests/*.test.mjs`, `npm run build`, `node ./node_modules/typescript/bin/tsc --noEmit`, and targeted ESLint with `node ./node_modules/eslint/bin/eslint.js app/journal components/ui/orbit-card.tsx components/ui/orbit-card-demo.tsx lib/use-prefers-reduced-motion.ts data/journal.ts tests --max-warnings 0`. The unit tests use Node's built-in runner and the existing TypeScript dependency. Smoke-test combined search/filter/reset, empty results, all three document destinations, keyboard access, the Laba Pintar case-study link, narrow-screen wrapping, orbit dots on hover/focus, touch scrolling, and motion preference handling. Check the shared components' default reduced-motion behavior separately. Verify public Drive permissions separately from local UI behavior. With `next dev`, use `http://localhost:3000`; the framework may block HMR/hydration on an unapproved alternative origin such as `127.0.0.1`.

Verification note (2026-12-06, OrbitCard integration): all 61 tests, TypeScript, targeted ESLint, and the production build pass. A headless Edge production smoke test verified hover/focus dots, wheel and touch scrolling, reduced-motion handling, combined search/filter/reset, links, and server-rendered content without JavaScript. Physical devices and other browser engines have not been verified.

## UI component setup

- Reusable shadcn-style components live in `components/ui`; application-specific Journal components remain in `app/journal`. The `@/*` TypeScript alias maps to the project root, and `cn` is available from `@/lib/utils`.
- `components/layout/PageTransition.tsx` keys route changes to the full pathname, including nested project case studies. The first Home load intentionally skips transitions so the name intro remains viewport-fixed; revisiting Home after navigation still animates. On navigation, a fixed charcoal curtain visibly sweeps up over the content while it fades and rises; the shared navigation/footer remain stationary. Both effects respect reduced-motion preferences.
- `components.json` points the shadcn CLI to `components/ui` and `app/globals.css`. Its Tailwind config path is intentionally empty for Tailwind v4; the existing `tailwind.config.ts` is not replaced. Tailwind and TypeScript are already installed, so no framework reinitialization is needed.
- Global Tailwind theme tokens and the shared OrbitCard motion-path keyframe live in `app/globals.css`. Orbit Card styles are locally namespaced in `components/ui/orbit-card-utils/orbit-card.css`; Journal-specific layout and colors are applied through Tailwind classes, without a global demo theme.
- Contact, Projects, and Journal page titles reuse Home's `components/ui/pixel-headline.tsx` and the SVG bitmap alphabet in `data/pixel-font.ts`, not a CSS mask over a regular font. They keep accessible heading text, responsive word wrapping, the existing GSAP effects, and reduced-motion behavior. Optional `mutedWord` and `mutedClassName` props preserve the page titles' gray separators independently of the accent split; Home's default behavior is unchanged.
- `components/ui/card.tsx` contains the supplied Card primitives, with the heading ref corrected to `HTMLHeadingElement`. The global theme adds only the missing card color tokens.
- `components/ui/microkit-social-highlight-cards.tsx` provides the footer's compact, focus-accessible social highlight cards. It receives email and social destinations from the existing profile data; no third-party demo URLs or dependencies are used.
- `components/ui/glass-card.tsx` remains a reusable shared component with configurable glass properties, spring-driven pointer lighting, and safe fallbacks when URL backdrop filters are unsupported. Journal no longer imports GlassCard; its card interaction is isolated to OrbitCard.
- `components/ui/features-with-panel.tsx` is the reusable adaptation of the supplied [ScrollX UI component](https://21st.dev/@scrollxui/components/features-with-panel) (MIT), with typed `items`, stable `id`, `title`, optional `description`, and ReactNode `content`. It is no longer imported by Journal; it and its dependency are left intact rather than undoing shared UI setup. No demo route is added.
- `motion` is pinned to `12.43.0` to share the existing `framer-motion` version rather than upgrading unrelated animation code. No additional provider, global store, registry API key, or media service is required.
- For later CLI additions, use `npx shadcn@latest add <component>` and review the diff before accepting overwrites of existing components or custom dark/neon tokens. Do not rerun `init` over this configured project.
