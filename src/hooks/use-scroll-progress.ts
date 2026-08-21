import { useEffect, useState } from "react";

/**
 * Returns a 0-1 value representing how far the user has scrolled through
 * the page. Updated via passive scroll listener — no GSAP dependency.
 */
export function useScrollProgress(): number {
  const [progress, setProgress] = useState(0);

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
    };
  }, []);

  return progress;
}
