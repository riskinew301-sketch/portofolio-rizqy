import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PageTransition } from "@/components/layout/PageTransition";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { ScrollToTop } from "@/components/ui/ScrollToTop";
import { uiContent } from "@/data/content";

export const metadata: Metadata = {
  title: "Rizqy Naufal Pradana — Software & Network Engineer | Google Student Ambassador '26",
  description:
    "Interactive Personal Portfolio of Rizqy Naufal Pradana — Informatics Scholar at UMBY specializing in Computer Networking, Software Engineering, AIoT, and AI-Assisted Engineering.",
  keywords: [
    "Rizqy Naufal Pradana",
    "Software Engineer",
    "Network Engineer",
    "AI-Assisted Engineering",
    "Google Student Ambassador",
    "Next.js",
    "Laravel",
    "TypeScript",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="dark">
      <body className="min-h-screen flex flex-col bg-zinc-950 text-zinc-100 antialiased selection:bg-neon selection:text-zinc-950">
        <a href="#main-content" className="fixed left-4 top-4 z-[100] -translate-y-24 bg-neon px-4 py-3 font-mono text-sm font-bold text-zinc-950 focus:translate-y-0">
          {uiContent.navigation.skip}
        </a>
        <SmoothScrollProvider>
          <Navbar />
          <main id="main-content" tabIndex={-1} className="min-w-0 flex-1 w-full">
            <PageTransition>{children}</PageTransition>
          </main>
          <Footer />
          <ScrollToTop />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
