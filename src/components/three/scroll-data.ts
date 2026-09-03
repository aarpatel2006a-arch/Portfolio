/**
 * Module-level scroll state — written by a passive scroll listener, read by
 * R3F `useFrame` on every tick.  Zero React re-renders: every field is a
 * plain mutable property on a singleton object.
 */
export const scrollData = {
  progress: 0,
  velocity: 0,
  /** Smoothed velocity for camera/object drift — decays each frame via useFrame. */
  smoothVelocity: 0,
};

let lastY = 0;
let lastT = 0;

function onScroll() {
  const y = window.scrollY;
  const t = performance.now();
  const dt = Math.max(t - lastT, 1);
  scrollData.velocity = (y - lastY) / dt; // px/ms
  lastY = y;
  lastT = t;

  const scrollH = document.documentElement.scrollHeight - window.innerHeight;
  scrollData.progress = scrollH > 0 ? Math.min(y / scrollH, 1) : 0;
}

if (typeof window !== "undefined") {
  window.addEventListener("scroll", onScroll, { passive: true });
}
