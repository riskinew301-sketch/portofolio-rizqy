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

- Each article includes its category, contribution, work status, topic tags, and structured sections. A section can include a captioned table.
- Keep selection achievements separate from publication status. Laba Pintar was one of 500 selected papers in a selection with more than 2,000 **applicants**, according to the author; this is not a paper-submission count, rank, or journal/proceedings publication claim.
- The MobileNetV3/CLAHE article is a research plan, not completed experimental results. The VLAN article describes the author's completed Packet Tracer simulation, not a physical-device benchmark.
- Do not add unverified publication dates, metrics, private source-document paths, credentials, or original PDFs. Reading time is calculated from article text at approximately 200 words per minute in `lib/journal.ts`.
- The client archive supports combined topic/search filtering and a native dialog reader with keyboard dismissal, focus return, background scroll locking, and a scrollable table on narrow screens.
- Topic visuals are local SVG illustrations, not screenshots or measured research data. Reduced-motion preferences disable card movement.

After editing Journal content or components, run `node --test tests/journal.test.mjs`, `npm run build`, `npx tsc --noEmit`, and targeted ESLint for `app/journal`, `data/journal.ts`, `data/content.ts`, `lib/journal.ts`, `types/index.ts`, and `tests/journal.test.mjs`. The unit tests use Node's built-in runner and the existing TypeScript dependency. Smoke-test search/reset, all three readers, Escape/focus return, the VLAN table, and the Laba Pintar case-study link on desktop and mobile widths.
