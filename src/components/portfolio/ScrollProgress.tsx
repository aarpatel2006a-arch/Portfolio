import { useScrollProgress } from "@/hooks/use-scroll-progress";

/**
 * Thin, premium scroll-progress indicator fixed to the top of the viewport.
 * Uses a CSS scaleX transform (GPU-composited, no layout thrash).
 * Hidden when not scrolled; transparent under reduced motion.
 */
export function ScrollProgress() {
  const progress = useScrollProgress();

  return (
    <div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-50 h-px origin-left bg-primary/30"
      style={{
        transform: `scaleX(${progress})`,
        opacity: progress > 0.005 ? 1 : 0,
        transition: "opacity 0.25s ease",
      }}
    />
  );
}
