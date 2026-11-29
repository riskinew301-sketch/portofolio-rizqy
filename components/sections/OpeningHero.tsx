"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { OpeningIntro } from "@/components/ui/OpeningIntro";
import { HeroSection } from "@/components/sections/HeroSection";

// Replay on a fresh page load, not each time the visitor returns via navigation.
// The server snapshot stays constant, avoiding a hydration-dependent first frame.
let openingPlayed = false;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};
const getSnapshot = () => openingPlayed;
const getServerSnapshot = () => false;
const completeOpening = () => {
  openingPlayed = true;
  listeners.forEach((listener) => listener());
};

export function OpeningHero() {
  const complete = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [revealing, setRevealing] = useState(false);
  const reveal = useCallback(() => setRevealing(true), []);

  return (
    <>
      {!complete && <OpeningIntro onReveal={reveal} onComplete={completeOpening} />}
      <HeroSection ready={complete || revealing} />
      <noscript>
        <style>{`[data-opening-intro] { display: none !important; } [data-hero-reveal], [data-hero-reveal] > * { opacity: 1 !important; transform: none !important; }`}</style>
      </noscript>
    </>
  );
}
