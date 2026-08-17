import Lenis from "lenis";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { setLenis } from "@/lib/scroll";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

/**
 * Global smooth scrolling (Lenis) synced with GSAP ScrollTrigger.
 * Respects `prefers-reduced-motion` — the site stays fully usable without it.
 */
export function SmoothScroll() {
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 0.9,
      easing: (t: number) => 1 - Math.pow(1 - t, 4),
      smoothWheel: true,
    });
    setLenis(lenis);

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Recalculate triggers once the layout has settled.
    const refresh = window.setTimeout(() => ScrollTrigger.refresh(), 600);

    // Safari serves back/forward navigations from bfcache without firing
    // load — refresh pin/trigger positions so pinned sections don't glitch
    // when the user swipes back onto the page.
    const onShow = () => ScrollTrigger.refresh();
    window.addEventListener("pageshow", onShow);

    return () => {
      window.clearTimeout(refresh);
      window.removeEventListener("pageshow", onShow);
      gsap.ticker.remove(tick);
      setLenis(null);
      lenis.destroy();
    };
  }, [prefersReduced]);

  return null;
}
