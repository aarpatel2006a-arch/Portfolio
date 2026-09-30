import { useLayoutEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { site } from "@/data/personal";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

const pad = (n: number) => String(Math.round(n)).padStart(2, "0");

/**
 * Premium typographic preloader:
 *   thin rule draws → name masked-reveals → eyebrow letter-spacing tightens
 *   → counter steps 00→25→50→75→100 with a synced progress line → content
 *   lifts out → curtain sweeps upward revealing the hero.
 * The stepped rhythm is a presentational ease over the same run — progress
 * itself stays continuous underneath. ~1.9s total, hard-capped so it can
 * never trap the user. Under reduced motion: instant frame.
 */
export function Preloader({ onDone }: { onDone: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);
  const tagRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const ruleRef = useRef<HTMLDivElement>(null);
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
    const safety = window.setTimeout(finish, 2400);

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

    // Phase 1: anticipation — thin rule draws across center
    tl.fromTo(
      ruleRef.current,
      { scaleX: 0 },
      { scaleX: 1, duration: 0.4, ease: "power3.inOut" },
      0,
    )
      // Phase 2: name masked-reveals from center
      .fromTo(
        nameRef.current,
        { yPercent: 120, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.35, ease: "power4.out" },
        0.24,
      )
      // Phase 3: eyebrow letter-spacing tightens in
      .fromTo(
        tagRef.current,
        { opacity: 0, letterSpacing: "0.6em" },
        { opacity: 1, letterSpacing: "0.22em", duration: 0.24, ease: "power2.out" },
        0.36,
      )
      // Phase 4: counter fades in
      .fromTo(
        counterRef.current,
        { opacity: 0, y: 26 },
        { opacity: 1, y: 0, duration: 0.2, ease: "power2.out" },
        0.44,
      )
      // Phase 5: counter counts 00 → 100 with the bar synced. The reported
      // number snaps to the editorial rhythm 0/25/50/75/100 while the bar
      // and the underlying progress stay perfectly smooth.
      .to(state, {
        value: 100,
        duration: 0.7,
        ease: "power2.inOut",
        onUpdate: () => {
          const raw = state.value;
          const stepped = Math.round(raw / 25) * 25;
          if (counterRef.current) counterRef.current.textContent = pad(stepped);
          if (barRef.current) {
            barRef.current.style.transform = `scaleX(${raw / 100})`;
          }
        },
      }, 0.48)
      // Phase 6: center content lifts out
      .to(centerRef.current, {
        y: -34,
        opacity: 0,
        duration: 0.24,
        ease: "power2.in",
      }, 1.22)
      // Phase 7: rule fades
      .to(ruleRef.current, {
        opacity: 0,
        duration: 0.16,
        ease: "power2.in",
      }, 1.26)
      // Phase 8: curtain sweeps upward
      .to(root, {
        yPercent: -100,
        duration: 0.55,
        ease: "power4.inOut",
      }, 1.34);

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
        {/* Wordmark + name */}
        <div className="overflow-hidden">
          <div
            ref={nameRef}
            className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl"
          >
            {site.name}
          </div>
        </div>

        {/* Eyebrow with letter-spacing animation */}
        <div
          ref={tagRef}
          className="eyebrow mt-4"
          style={{ letterSpacing: "0.22em" }}
        >
          {site.eyebrow}
        </div>
      </div>

      {/* Horizontal rule that draws in */}
      <div
        ref={ruleRef}
        className="absolute top-[42%] left-1/2 h-px w-[min(280px,50vw)] origin-left -translate-x-1/2 bg-ink/15"
        aria-hidden="true"
      />

      {/* Oversized progress counter */}
      <div
        ref={counterRef}
        aria-hidden="true"
        className="absolute bottom-8 right-6 font-display text-[clamp(4rem,14vw,9rem)] italic leading-none text-ink/85 sm:right-10"
      >
        00
      </div>

      {/* Progress bar */}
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
