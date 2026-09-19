import { createElement, useLayoutEffect, useRef, type ReactNode } from "react";
import { gsap, SplitText } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

type AnimatedTextProps = {
  children: ReactNode;
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "div" | "span";
  className?: string;
  /** Hold before the lines start rising (fraction of the scroll window). */
  delay?: number;
  /** Stagger between masked lines (fraction of the scroll window). */
  stagger?: number;
  /** Starting vertical offset of the masked lines (percent). */
  y?: number;
  /** ScrollTrigger start position. */
  start?: string;
  /** ScrollTrigger end position. */
  end?: string;
};

/**
 * Reusable editorial text reveal.
 *
 * Splits the element into masked lines (GSAP SplitText) and slides each line
 * up out of its mask as it travels through the scroll window. The tween is
 * scrubbed, so the lines are positioned by scroll progress rather than played
 * once: scrolling back up walks the reveal backwards through the exact same
 * states. Resizes re-split and rebuild the tween (autoSplit).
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
  start = "top 88%",
  end = "top 50%",
}: AnimatedTextProps) {
  const ref = useRef<HTMLElement | null>(null);
  const prefersReduced = usePrefersReducedMotion();

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReduced) return;

    let cancelled = false;
    let split: SplitText | null = null;
    let timeline: gsap.core.Timeline | null = null;

    const rebuild = (instance: SplitText) => {
      timeline?.scrollTrigger?.kill();
      timeline?.kill();
      timeline = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start,
          end,
          scrub: 0.5,
          invalidateOnRefresh: true,
        },
      });
      timeline.fromTo(
        instance.lines,
        { yPercent: y, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1,
          delay,
          stagger,
          ease: "power4.out",
        },
      );
    };

    const setup = () => {
      if (cancelled) return;
      split = SplitText.create(el, {
        type: "lines",
        mask: "lines",
        autoSplit: true,
        onSplit(instance) {
          // Runs on first split and again after every re-split (resize,
          // font swap) so the scrubbed tween always targets live elements.
          rebuild(instance);
        },
      });
    };

    // Web fonts (Inter Variable / Instrument Serif) can still be loading when
    // the first section headers mount. Splitting before they arrive bakes in
    // fallback-font line breaks that never re-split on slower devices, which
    // leaves masked title reveals visibly misaligned. Wait for fonts to be
    // ready (only when they're actually pending) so lines match the real
    // layout — reveals are scroll-triggered, so users never notice the wait.
    const fonts = typeof document !== "undefined" ? document.fonts : null;
    if (fonts && fonts.status === "loading") {
      fonts.ready.then(setup).catch(setup);
    } else {
      setup();
    }

    return () => {
      cancelled = true;
      timeline?.scrollTrigger?.kill();
      timeline?.kill();
      if (split) {
        const lines = split.lines;
        split.revert();
        gsap.killTweensOf(lines);
      }
    };
  }, [prefersReduced, delay, stagger, y, start, end]);

  return createElement(as, { ref: ref as never, className }, children);
}
