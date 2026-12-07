"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { navigationLinks, siteContent, uiContent } from "@/data/content";
import { Avatar } from "@/components/ui/Avatar";
import { SlideTabs } from "@/components/ui/slide-tabs";
import { useHydrated } from "@/lib/use-hydrated";

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    firstLinkRef.current?.focus();

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        toggleRef.current?.focus();
      }
    };
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) {
        setMobileMenuOpen(false);
      }
    };
    const close = () => setMobileMenuOpen(false);
    const desktop = window.matchMedia("(min-width: 768px)");
    document.addEventListener("keydown", closeOnEscape);
    document.addEventListener("pointerdown", closeOutside);
    desktop.addEventListener("change", close);
    window.addEventListener("popstate", close);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("pointerdown", closeOutside);
      desktop.removeEventListener("change", close);
      window.removeEventListener("popstate", close);
    };
  }, [mobileMenuOpen]);

  return (
    <header ref={headerRef} className="sticky top-0 z-50 w-full border-b border-zinc-800 bg-zinc-950/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <Link
          href="/"
          onClick={() => setMobileMenuOpen(false)}
          className="flex min-w-0 items-center gap-2 sm:gap-3 group"
        >
          <Avatar
            src={siteContent.profile.avatarUrl}
            name={siteContent.profile.name}
            role="GSA '26"
            size="sm"
          />
          <div className="min-w-0">
            <span className="block truncate font-mono text-[10px] sm:text-xs font-bold text-zinc-100 group-hover:text-neon transition-colors">
              {siteContent.profile.name.toUpperCase()}
            </span>
          </div>
        </Link>

        <nav aria-label={uiContent.navigation.label} className="ml-auto hidden md:flex shrink-0 items-center">
          <SlideTabs tabs={navigationLinks} />
        </nav>

        <button
          type="button"
          ref={toggleRef}
          disabled={!hydrated}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden flex size-11 shrink-0 items-center justify-center text-zinc-300 hover:text-neon"
          aria-label={mobileMenuOpen ? uiContent.navigation.close : uiContent.navigation.open}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <nav id="mobile-navigation" aria-label={uiContent.navigation.label} className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto md:hidden border-b border-t border-zinc-800 bg-zinc-950 px-4 py-4 space-y-2 shadow-xl">
          {navigationLinks.map((link, index) => {
            const isActive = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                ref={index === 0 ? firstLinkRef : undefined}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex min-h-12 items-center font-mono text-sm uppercase tracking-widest py-3 border-l-2 pl-3 transition-colors ${
                  isActive
                    ? "border-neon text-neon font-bold bg-zinc-900/50"
                    : "border-transparent text-zinc-400 hover:text-zinc-100"
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </nav>
      )}
      <noscript>
        <nav aria-label={`${uiContent.navigation.label} (tanpa JavaScript)`} className="grid grid-cols-2 gap-2 border-t border-zinc-800 px-4 py-3 md:hidden">
          {navigationLinks.map((link) => (
            <Link key={link.href} href={link.href} className="flex min-h-11 items-center px-3 font-mono text-xs text-zinc-300">
              {link.name}
            </Link>
          ))}
        </nav>
      </noscript>
    </header>
  );
};
