"use client";

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const previousPathname = useRef(pathname);
  const [hasNavigated, setHasNavigated] = useState(false);

  useEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;
    setHasNavigated(true);
  }, [pathname]);

  // Keep the first-visit Home intro outside a transformed containing block.
  const shouldAnimate = pathname !== "/" || hasNavigated;

  return (
    <>
      <div key={pathname} className={shouldAnimate ? "page-route-enter" : undefined} data-page-transition={pathname}>
        {children}
      </div>
      {shouldAnimate && (
        <div
          key={`curtain-${pathname}`}
          aria-hidden="true"
          className="page-transition-curtain"
          data-page-transition-curtain={pathname}
        />
      )}
    </>
  );
}
