import { lazy, Suspense, useEffect, useState } from "react";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

const SceneContents = lazy(() => import("./SceneContents"));

/**
 * Fixed-position R3F Canvas that sits behind all HTML content.
 * Lazy-loaded ~1.2 s after mount so the preloader/hero paint first.
 * Entire scene is skipped when `prefers-reduced-motion: reduce` is set.
 */
export function SceneCanvas() {
  const prefersReduced = usePrefersReducedMotion();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (prefersReduced) return;
    const id = window.setTimeout(() => setReady(true), 1200);
    return () => window.clearTimeout(id);
  }, [prefersReduced]);

  if (prefersReduced || !ready) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
      style={{ contain: "layout style" }}
    >
      <Suspense fallback={null}>
        <SceneContents />
      </Suspense>
    </div>
  );
}
