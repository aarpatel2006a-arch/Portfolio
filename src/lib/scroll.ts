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
 * The page's current scroll position, taken from the smooth-scroll engine when
 * it is running so callers never read a value the engine is about to change.
 */
export function getScrollY() {
  return lenis ? lenis.animatedScroll : window.scrollY;
}

/**
 * Places the page at an exact scroll position with no animation. Used by the
 * pinned work run while the reader is dragging, so the horizontal track is
 * driven by the same page scroll as everything else on the site — one source
 * of truth, no second animation loop.
 */
export function setScrollY(y: number) {
  if (lenis) {
    lenis.scrollTo(y, { immediate: true, force: true });
  } else {
    window.scrollTo(0, y);
  }
}

/**
 * Animates the page to a scroll position (e.g. a measured card focal point in
 * Selected Work). Falls back to native smooth scrolling when the engine is not
 * running, and to an instant jump under reduced motion.
 */
export function scrollToY(y: number, duration = 0.8) {
  if (lenis) {
    lenis.scrollTo(y, {
      duration: prefersReducedMotion() ? 0 : duration,
      easing: (t: number) => 1 - Math.pow(1 - t, 4),
    });
  } else {
    window.scrollTo({
      top: y,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }
}

/**
 * Ref count for overlays that pause the smooth-scroll engine. Lenis intercepts
 * wheel events at the document level and calls `preventDefault()`, so while a
 * modal is open the wheel must be released from Lenis — otherwise the modal's
 * own scroll container never receives the gesture.
 */
let smoothScrollPauses = 0;

/**
 * Pauses smooth scrolling (halting any in-flight animation) without locking
 * the document. Containers marked with `data-lenis-prevent` — every modal
 * scroll area — are exempt from Lenis entirely, so they keep scrolling
 * natively while the page behind them is held still.
 *
 * Ref counted: nesting overlays can't resume scrolling early, and repeated
 * open/close cycles can't leave the engine stuck.
 */
export function pauseSmoothScroll() {
  smoothScrollPauses += 1;
  if (smoothScrollPauses === 1) lenis?.stop();
}

/** Releases one pause. Scrolling resumes when the last overlay closes. */
export function resumeSmoothScroll() {
  smoothScrollPauses = Math.max(0, smoothScrollPauses - 1);
  if (smoothScrollPauses === 0) lenis?.start();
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
