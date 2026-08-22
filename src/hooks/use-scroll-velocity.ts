import { useEffect, useRef, useState } from "react";

/**
 * Returns a normalised scroll velocity value between approximately -1 and 1,
 * plus the current scroll direction. Updated via passive scroll listener.
 * Designed for ambient reactions (marquee skew, subtle parallax boosts, etc.)
 * — NOT for driving critical animations (use ScrollTrigger for those).
 *
 * Normalisation is based on a reference velocity of ~1200 px/s (a fast
 * scroll). The value decays toward 0 when the user stops scrolling.
 */
export function useScrollVelocity() {
  const [velocity, setVelocity] = useState(0);
  const lastY = useRef(0);
  const lastTime = useRef(performance.now());
  const raf = useRef(0);

  useEffect(() => {
    const decay = () => {
      setVelocity((v) => {
        const next = v * 0.92; // smooth decay toward zero
        return Math.abs(next) < 0.005 ? 0 : next;
      });
      raf.current = requestAnimationFrame(decay);
    };

    const onScroll = () => {
      const now = performance.now();
      const dt = now - lastTime.current;
      if (dt > 0) {
        const dy = window.scrollY - lastY.current;
        const raw = dy / (dt / 1000); // px/s
        // normalise: ~1200 px/s → ±1
        const normalised = Math.max(-1, Math.min(1, raw / 1200));
        setVelocity(normalised);
      }
      lastY.current = window.scrollY;
      lastTime.current = now;
    };

    raf.current = requestAnimationFrame(decay);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(raf.current);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return velocity;
}

/**
 * Returns a ref to attach to an element, plus the current scroll direction.
 * The element gets a CSS custom property `--scroll-velocity` updated
 * continuously — useful for driving CSS-based ambient effects without JS
 * per-frame work.
 */
export function useScrollVelocityCSS() {
  const velocity = useScrollVelocity();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) {
      ref.current.style.setProperty("--scroll-velocity", String(velocity));
    }
  }, [velocity]);

  return { ref, velocity };
}
