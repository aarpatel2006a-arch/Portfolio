import type Lenis from "lenis";

let lenis: Lenis | null = null;

export function setLenis(instance: Lenis | null) {
  lenis = instance;
}

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Smoothly scrolls to an in-page anchor (e.g. "#about").
 * Uses Lenis when active, otherwise falls back to native smooth scrolling.
 */
export function scrollToSection(hash: string) {
  const selector = hash.startsWith("#") ? hash : `#${hash}`;
  const el = document.querySelector<HTMLElement>(selector);
  if (!el) return false;

  if (lenis) {
    lenis.scrollTo(el, {
      offset: -92,
      duration: prefersReducedMotion() ? 0 : 0.9,
      easing: (t: number) => 1 - Math.pow(1 - t, 4),
    });
  } else {
    el.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
  }
  return true;
}

/**
 * Scrolls back to the very top. Uses Lenis when active — a raw
 * `window.scrollTo({ behavior: "smooth" })` while Lenis is running fights
 * Lenis's own scroll animation and can feel janky on desktop.
 */
export function scrollToTop() {
  if (lenis) {
    lenis.scrollTo(0, {
      duration: prefersReducedMotion() ? 0 : 0.9,
      easing: (t: number) => 1 - Math.pow(1 - t, 4),
    });
  } else {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }
}

/**
 * Locks page scrolling while a full-screen overlay (e.g. the mobile menu)
 * is open. Pauses Lenis and pins the document height via
 * `html[data-scroll-lock]` so touch devices can't scroll the page behind
 * the overlay. The scroll position is preserved and restored on unlock.
 */
export function lockScroll(locked: boolean) {
  const root = document.documentElement;
  if (locked) {
    root.setAttribute("data-scroll-lock", "true");
    lenis?.stop();
  } else {
    root.removeAttribute("data-scroll-lock");
    lenis?.start();
  }
}
