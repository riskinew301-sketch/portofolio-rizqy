"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { SlideTabsProps } from "@/types";

export function SlideTabs({ tabs }: SlideTabsProps) {
  const pathname = usePathname();
  const listRef = useRef<HTMLUListElement>(null);
  const tabsRef = useRef<(HTMLLIElement | null)[]>([]);
  const [position, setPosition] = useState({ left: 0, width: 0, opacity: 0 });
  const activeIndex = Math.max(0, tabs.findIndex(
    (tab) => pathname === tab.href || (tab.href !== "/" && pathname.startsWith(tab.href))
  ));

  const moveTo = useCallback((index: number) => {
    const tab = tabsRef.current[index];
    if (tab) setPosition({ left: tab.offsetLeft, width: tab.offsetWidth, opacity: 1 });
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(() => moveTo(activeIndex));
    const observer = new ResizeObserver(() => moveTo(activeIndex));
    if (listRef.current) observer.observe(listRef.current);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [activeIndex, moveTo]);

  return (
    <ul
      ref={listRef}
      onPointerLeave={() => moveTo(activeIndex)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) moveTo(activeIndex);
      }}
      className="relative flex w-fit rounded-full border-2 border-zinc-700 bg-zinc-900 p-1"
    >
      {tabs.map((tab, index) => (
        <li
          key={tab.href}
          ref={(element) => { tabsRef.current[index] = element; }}
          onPointerEnter={(event) => { if (event.pointerType === "mouse") moveTo(index); }}
          className="relative z-10 font-mono text-xs uppercase tracking-widest text-white mix-blend-difference lg:text-sm"
        >
          <Link
            href={tab.href}
            aria-current={activeIndex === index ? "page" : undefined}
            onFocus={() => moveTo(index)}
            className="flex min-h-11 items-center rounded-full px-3 lg:px-5"
          >
            {tab.name}
          </Link>
        </li>
      ))}
      <motion.li
        aria-hidden="true"
        initial={false}
        animate={position}
        transition={{ type: "spring", stiffness: 350, damping: 30 }}
        className="pointer-events-none absolute z-0 h-11 rounded-full bg-neon"
      />
    </ul>
  );
}
