import { createElement, useLayoutEffect, useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger, SplitText } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

type AnimatedTextProps = {
  children: ReactNode;
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "div" | "span";
  className?: string;
  /** Delay before the reveal begins (seconds). */
  delay?: number;
  /** Stagger between masked lines (seconds). */
  stagger?: number;
  /** Starting vertical offset of the masked lines (percent). */
  y?: number;
  /** ScrollTrigger start position. */
  start?: string;
};

/**
 * Reusable editorial text reveal.
 *
 * Splits the element into masked lines (GSAP SplitText) and slides each line
 * up out of its mask when the element scrolls into view. Resizes keep the
 * split correct (autoSplit re-splits and re-applies the same logic).
 *
 * Accessibility: the underlying text nodes stay intact inside real headings/
 * paragraphs — animation is purely visual. Under `prefers-reduced-motion` the
 * text renders untouched.
 */
export function AnimatedText({
  children,
  as = "div",
  className,
  delay = 0,
  stagger = 0.08,
  y = 112,
  start = "top 85%",
}: AnimatedTextProps) {
  const ref = useRef<HTMLElement | null>(null);
  const prefersReduced = usePrefersReducedMotion();

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReduced) return;

    let revealed = false;

    const split = SplitText.create(el, {
      type: "lines",
      mask: "lines",
      autoSplit: true,
      onSplit(self) {
        // On first split: hide lines behind their masks. On auto re-split
        // (resize) leave already-revealed text visible.
        if (!revealed) {
          gsap.set(self.lines, { yPercent: y, opacity: 0 });
        }
      },
    });

    const trigger = ScrollTrigger.create({
      trigger: el,
      start,
      once: true,
      onEnter() {
        revealed = true;
        gsap.to(split.lines, {
          yPercent: 0,
          opacity: 1,
          duration: 1.05,
          delay,
          stagger,
          ease: "power4.out",
          overwrite: true,
        });
      },
    });

    return () => {
      trigger.kill();
      split.revert();
      gsap.killTweensOf(split.lines);
    };
  }, [prefersReduced, delay, stagger, y, start]);

  return createElement(
    as,
    { ref: ref as never, className },
    children,
  );
}
