"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  if (typeof window === "undefined" || !window.matchMedia) return () => undefined;
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

const getSnapshot = () =>
  typeof window === "undefined" || !window.matchMedia || window.matchMedia(QUERY).matches;
const getServerSnapshot = () => true;

// Start at rest on the server, then follow the real device preference and its
// changes. Callers can offer an explicit, local opt-in without altering the OS.
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
