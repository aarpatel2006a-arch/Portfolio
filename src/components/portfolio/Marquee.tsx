import { useLayoutEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { cn } from "@/lib/utils";

/**
 * Oversized editorial marquee — words drawn only from the site's existing
 * content (positioning + principles). The strip loops on a GPU-friendly CSS
 * transform; a GSAP ScrollTrigger adds a subtle skew + drift that reacts to
 * scroll velocity on fine pointers. Decorative (aria-hidden, pointer-events
 * none); disabled under reduced motion.
 */
const WORDS = [
  "Business",
  "Analysis",
  "Strategy",
  "Finance",
  "Research",
  "Execution",
] as const;

const SEP = "·";

export function Marquee({ className }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const skewRef = useRef<HTMLDivElement>(null);
  const driftRef = useRef<HTMLDivElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  useLayoutEffect(() => {
    const skew = skewRef.current;
    if (!skew || prefersReduced) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px) and (pointer: fine)", () => {
      const clampSkew = gsap.utils.clamp(-1.4, 1.4);
      const clampX = gsap.utils.clamp(-26, 26);
      const trigger = ScrollTrigger.create({
        // official GSAP velocity pattern — fires on every scroll update
        onUpdate(self) {
          const v = self.getVelocity();
          gsap.to(skew, {
            skewY: clampSkew(v / 1400),
            duration: 0.5,
            ease: "power2.out",
            overwrite: true,
          });
          gsap.to(driftRef.current, {
            x: clampX(v * 0.015),
            duration: 0.5,
            ease: "power2.out",
            overwrite: true,
          });
        },
      });
      return () => {
        trigger.kill();
        gsap.to(skew, { skewY: 0, duration: 0.4, overwrite: true });
        gsap.to(driftRef.current, { x: 0, duration: 0.4, overwrite: true });
      };
    });

    return () => mm.revert();
  }, [prefersReduced]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none relative select-none overflow-hidden py-10 md:py-14",
        className,
      )}
    >
      <div ref={skewRef} className="will-change-transform">
        <div ref={driftRef} className="marquee-track will-change-transform">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center" aria-hidden={dup === 1}>
              {WORDS.map((word, i) => (
                <span key={`${dup}-${word}`} className="flex shrink-0 items-center">
                  <span
                    className={cn(
                      "marquee-word",
                      i % 2 === 1 && "marquee-word-serif",
                    )}
                  >
                    {word}
                  </span>
                  <span className="marquee-sep">{SEP}</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
