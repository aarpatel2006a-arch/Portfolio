import type Lenis from "lenis";

let lenis: Lenis | null = null;

export function setLenis(instance: Lenis | null) {
  lenis = instance;
}

/**
 * Smoothly scrolls to an in-page anchor (e.g. "#about").
 * Uses Lenis when active, otherwise falls back to native smooth scrolling.
 */
export function scrollToSection(hash: string) {
  const selector = hash.startsWith("#") ? hash : `#${hash}`;
  const el = document.querySelector<HTMLElement>(selector);
  if (!el) return false;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (lenis) {
    lenis.scrollTo(el, {
      offset: -92,
      duration: reduce ? 0 : 0.9,
      easing: (t: number) => 1 - Math.pow(1 - t, 4),
    });
  } else {
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }
  return true;
}
