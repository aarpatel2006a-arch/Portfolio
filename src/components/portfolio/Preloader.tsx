import { useLayoutEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { site } from "@/data/personal";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

/**
 * Brief cinematic preloader (≤ ~1.4s):
 *   Aaryan Patel → BUSINESS • FINANCE • STRATEGY → progress → reveal.
 * Never blocks the page: if anything stalls, a hard timeout finishes it.
 * Under reduced motion the sequence collapses to a single instant frame.
 */
export function Preloader({ onDone }: { onDone: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);
  const tagRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      onDone();
    };

    // hard safety net — never block the experience
    const safety = window.setTimeout(finish, 2200);

    if (prefersReduced) {
      window.setTimeout(finish, 250);
      return () => {
        window.clearTimeout(safety);
        gsap.killTweensOf(root);
      };
    }

    const tl = gsap.timeline({
      onComplete: () => {
        window.clearTimeout(safety);
        finish();
      },
    });

    tl.fromTo(
      nameRef.current,
      { yPercent: 120, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 0.7, ease: "power4.out" },
    )
      .fromTo(
        tagRef.current,
        { opacity: 0, letterSpacing: "0.6em" },
        { opacity: 1, letterSpacing: "0.22em", duration: 0.6, ease: "power2.out" },
        "-=0.35",
      )
      .fromTo(
        barRef.current,
        { scaleX: 0 },
        { scaleX: 1, duration: 0.9, ease: "power2.inOut" },
        "-=0.25",
      )
      .to(root, {
        yPercent: -100,
        duration: 0.8,
        ease: "power4.inOut",
        delay: 0.15,
      });

    return () => {
      window.clearTimeout(safety);
      tl.kill();
    };
  }, [prefersReduced, onDone]);

  return (
    <div
      ref={rootRef}
      role="status"
      aria-label="Loading"
      className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-background"
    >
      <div className="flex flex-col items-center text-center">
        <div className="glass-chip flex h-14 w-14 items-center justify-center rounded-2xl">
          <span className="font-display text-2xl italic text-primary">
            {site.monogram}
          </span>
        </div>
        <div className="mt-7 overflow-hidden">
          <div
            ref={nameRef}
            className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl"
          >
            {site.name}
          </div>
        </div>
        <div
          ref={tagRef}
          className="eyebrow mt-4"
          style={{ letterSpacing: "0.22em" }}
        >
          {site.eyebrow}
        </div>
      </div>
      <div className="absolute bottom-14 left-1/2 h-px w-40 -translate-x-1/2 overflow-hidden bg-ink/10">
        <div
          ref={barRef}
          className="h-full w-full origin-left bg-primary"
          style={{ transform: "scaleX(0)" }}
        />
      </div>
    </div>
  );
}
