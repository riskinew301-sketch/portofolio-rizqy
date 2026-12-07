"use client";

import { useEffect, useState } from "react";
import { useLenis } from "lenis/react";
import { ArrowUp } from "lucide-react";
import { uiContent } from "@/data/content";

export function ScrollToTop() {
  const [visible, setVisible] = useState(false);
  const lenis = useLenis();

  useEffect(() => {
    const update = () => setVisible(window.scrollY > 500);
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => window.removeEventListener("scroll", update);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      aria-label={uiContent.navigation.backToTop}
      title={uiContent.navigation.backToTop}
      onClick={() => {
        if (lenis) lenis.scrollTo(0);
        else window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
        document.getElementById("main-content")?.focus({ preventScroll: true });
      }}
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 flex size-12 items-center justify-center border border-neon/50 bg-zinc-950/95 text-neon shadow-lg transition-colors hover:bg-neon hover:text-zinc-950 sm:right-6"
    >
      <ArrowUp className="size-5" aria-hidden="true" />
    </button>
  );
}
