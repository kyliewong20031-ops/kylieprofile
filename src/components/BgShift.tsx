"use client";

import { useEffect } from "react";

/**
 * Smoothly changes the page background to match whichever
 * [data-bg] section is in the middle of the screen.
 */
export function BgShift() {
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-bg]"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) document.body.dataset.bg = (e.target as HTMLElement).dataset.bg;
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => {
      io.disconnect();
      delete document.body.dataset.bg;
    };
  }, []);
  return null;
}
