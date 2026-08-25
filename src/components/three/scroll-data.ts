import { useFrame } from "@react-three/fiber";

/**
 * Module-level scroll state. Mutated by a passive scroll listener.
 * Read inside useFrame — zero React re-renders.
 */
interface ScrollData {
  progress: number;
  velocity: number;
}

export const scrollData: ScrollData = { progress: 0, velocity: 0 };

let listenerAttached = false;
let lastY = 0;
let lastTime = performance.now();

function ensureListener() {
  if (listenerAttached) return;
  listenerAttached = true;

  const onScroll = () => {
    const now = performance.now();
    const dt = now - lastTime;
    if (dt > 0) {
      const dy = window.scrollY - lastY;
      scrollData.velocity = Math.max(-1, Math.min(1, (dy / (dt / 1000)) / 1200));
    }
    lastY = window.scrollY;
    lastTime = now;

    const scrollH = document.documentElement.scrollHeight - window.innerHeight;
    scrollData.progress = scrollH > 0 ? window.scrollY / scrollH : 0;
  };

  window.addEventListener("scroll", onScroll, { passive: true });
}

/**
 * Attach inside any R3F component that lives in the scene tree.
 * Runs velocity decay each frame and ensures the scroll listener exists.
 */
export function useScrollBridge() {
  ensureListener();
  useFrame(() => {
    scrollData.velocity *= 0.92;
    if (Math.abs(scrollData.velocity) < 0.005) scrollData.velocity = 0;
  });
}
