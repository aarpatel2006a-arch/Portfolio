import { useLayoutEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { site } from "@/data/personal";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { Portrait } from "./Portrait";

const pad = (n: number) => String(Math.round(n)).padStart(2, "0");

/**
 * Cinematic preloader (~1.5s, hard-capped so it can never block the page):
 *   masked wordmark reveal → BUSINESS • FINANCE • STRATEGY → 00→100 counter
 *   with synced progress bar → counter lifts → curtain sweeps up → hero under.
 * Under reduced motion the sequence collapses to a single instant frame.
 */
export function Preloader({ onDone }: { onDone: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);
  const tagRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLDivElement>(null);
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
    const safety = window.setTimeout(finish, 2100);

    if (prefersReduced) {
      window.setTimeout(finish, 150);
      return () => {
        window.clearTimeout(safety);
        gsap.killTweensOf(root);
      };
    }

    const state = { value: 0 };

    const tl = gsap.timeline({
      onComplete: () => {
        window.clearTimeout(safety);
        finish();
      },
    });

    // Absolute-positioned so the whole sequence completes ~1.8s and the
    // curtain always finishes before the safety net can fire.
    tl.fromTo(
      nameRef.current,
      { yPercent: 120, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 0.36, ease: "power4.out" },
      0,
    )
      .fromTo(
        tagRef.current,
        { opacity: 0, letterSpacing: "0.6em" },
        { opacity: 1, letterSpacing: "0.22em", duration: 0.28, ease: "power2.out" },
        0.16,
      )
      .fromTo(
        counterRef.current,
        { opacity: 0, y: 26 },
        { opacity: 1, y: 0, duration: 0.22, ease: "power2.out" },
        0.24,
      )
      .to(
        state,
        {
          value: 100,
          duration: 0.64,
          ease: "power3.out",
          onUpdate: () => {
            const v = state.value;
            if (counterRef.current) counterRef.current.textContent = pad(v);
            if (barRef.current) {
              barRef.current.style.transform = `scaleX(${v / 100})`;
            }
          },
        },
        0.26,
      )
      // counter + wordmark lift, then the whole panel sweeps up like a curtain
      .to(centerRef.current, { y: -30, opacity: 0, duration: 0.24, ease: "power2.in" }, 1.02)
      .to(root, { yPercent: -100, duration: 0.6, ease: "power4.inOut" }, 1.26);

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
      className="fixed inset-0 z-[90] flex flex-col items-center justify-center overflow-hidden bg-background"
    >
      <div ref={centerRef} className="flex flex-col items-center text-center">
        <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-md border border-ink/15 bg-card">
          <Portrait className="text-2xl" />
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

      {/* oversized progress counter */}
      <div
        ref={counterRef}
        aria-hidden="true"
        className="absolute bottom-8 right-6 font-display text-[clamp(4rem,14vw,9rem)] italic leading-none text-ink/85 sm:right-10"
      >
        00
      </div>

      {/* progress bar */}
      <div className="absolute bottom-0 left-0 h-px w-full bg-ink/10">
        <div
          ref={barRef}
          className="h-full w-full origin-left bg-primary"
          style={{ transform: "scaleX(0)" }}
        />
      </div>
    </div>
  );
}
