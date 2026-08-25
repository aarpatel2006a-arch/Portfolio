import { useEffect, useRef, useState } from "react";

/**
 * Returns a normalised 0–1 progress value for how far through a
 * given section the user has scrolled, plus a boolean for whether the
 * section is currently in the viewport.
 */
export function useSectionProgress(id: string) {
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const el = document.getElementById(id);
    if (!el) return;

    const onScroll = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // progress: 0 when top of section enters viewport, 1 when bottom leaves
      const total = rect.height + vh;
      const current = vh - rect.top;
      setProgress(Math.max(0, Math.min(1, current / total)));
      setActive(rect.top < vh && rect.bottom > 0);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [id]);

  return { progress, active };
}

/**
 * Returns the normalised 0–1 scroll progress of the entire page.
 */
export function useGlobalProgress() {
  const [progress, setProgress] = useState(0);
  const raf = useRef(0);

  useEffect(() => {
    const update = () => {
      const scrollH = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(scrollH > 0 ? window.scrollY / scrollH : 0);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      cancelAnimationFrame(raf.current);
    };
  }, []);

  return progress;
}
