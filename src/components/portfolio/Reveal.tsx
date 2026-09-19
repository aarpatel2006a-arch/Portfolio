import { useLayoutEffect, useRef, type ReactNode } from "react";
import { gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

type RevealProps = {
  children: ReactNode;
  className?: string;
  /**
   * Hold, in timeline units, before the reveal begins. Used to offset
   * siblings of a group (a value of 0.15 ≈ a 15% stagger across the window).
   */
  delay?: number;
  /** Starting vertical offset (px). */
  y?: number;
  /** Mask the content with an inset clip-path as it rises (default). */
  clip?: boolean;
  /** Scroll window start (ScrollTrigger position string). */
  start?: string;
  /** Scroll window end (ScrollTrigger position string). */
  end?: string;
};

/**
 * Editorial reveal — mask + fade + rise, driven by scroll progress.
 *
 * This is scrubbed: 0% of the scroll window is the untouched state, 100% is
 * the settled state, and every position in between maps directly to how far
 * the element has travelled. Reverse the scroll and the reveal reverses from
 * exactly where it was — no restart, no jump, no waiting for a re-trigger.
 *
 * Under `prefers-reduced-motion` content renders untouched and fully visible.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 32,
  clip = true,
  start = "top 94%",
  end = "top 62%",
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReduced) return;

    const fromVars = clip
      ? { opacity: 0, y, scale: 0.97, clipPath: "inset(12% 0% 0% 0%)" }
      : { opacity: 0, y };
    const toVars = clip
      ? { opacity: 1, y: 0, scale: 1, clipPath: "inset(0% 0% 0% 0%)" }
      : { opacity: 1, y: 0 };

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: el,
        start,
        end,
        scrub: 0.5,
        invalidateOnRefresh: true,
      },
    });
    tl.fromTo(el, fromVars, { ...toVars, duration: 1, ease: "power3.out" }, delay);

    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, [prefersReduced, delay, y, clip, start, end]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
