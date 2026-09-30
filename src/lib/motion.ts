/**
 * ─── Motion tokens ───────────────────────────────────────────────────────────
 * Single source of truth for Phase 2 motion timing and easing. Components
 * import from here so the motion language stays consistent (mass, inertia,
 * editorial pacing) instead of scattering arbitrary durations/eases.
 *
 * Used by: Preloader, Hero, Reveal, AnimatedText, Section, SelectedWork,
 * About, Experience, Skills, Credentials, Contact, Footer.
 */

/** Entrance curves — controlled acceleration → soft landing (ease-out). */
export const easeEntrance = "power3.out" as const;

/** Exit curves — ease-in, gather momentum before leaving. */
export const easeExit = "power2.in" as const;

/** Signature editorial curve — long ease-out with a whisper of overshoot. */
export const easeEditorial = "power4.out" as const;

/** Micro-interactions: 150–350ms. Hover states, arrows, underlines. */
export const DUR_MICRO = 0.22;
/** UI transitions: 300–700ms. Menus, chips, indicator lines. */
export const DUR_UI = 0.45;
/** Editorial reveals: 600–1200ms. Masked text, tiles, section statements. */
export const DUR_EDITORIAL = 0.9;
/** Large choreographed moments (hero name, preloader curtain). */
export const DUR_STATEMENT = 1.15;

/** Scrub smoothing for scroll-linked storytelling (seconds of catch-up). */
export const SCRUB_FINE = 0.5;
export const SCRUB_FLOW = 0.6;
export const SCRUB_HEAVY = 0.8;

/** Standard scroll windows (ScrollTrigger start/end) used across sections. */
export const WINDOW_ENTER = { start: "top 88%", end: "top 52%" } as const;
export const WINDOW_SETTLE = { start: "top 92%", end: "top 58%" } as const;
export const WINDOW_FULL = { start: "top bottom", end: "bottom top" } as const;
