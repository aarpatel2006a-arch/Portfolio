import { useLayoutEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { interests, site } from "@/data/personal";
import { cn } from "@/lib/utils";

/**
 * Oversized editorial marquee — the vocabulary is DERIVED from the site's own
 * content data (the positioning line + the verified interest areas), so the
 * strip can never drift away from what the record actually says. The strip
 * loops on a GPU-friendly CSS transform; a GSAP ScrollTrigger adds a subtle
 * skew + drift that reacts to scroll velocity on fine pointers. Decorative
 * (aria-hidden, pointer-events none); disabled under reduced motion.
 */
const WORDS = [
  ...site.positioning.split(" • "),
  ...interests.filter((interest) => !site.positioning.includes(interest)),
] as const;

const SEP = "·";

export function Marquee({ className }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const skewRef = useRef<HTMLDivElement>(null);
  const driftRef = useRef<HTMLDivElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  // Pause the continuous CSS loop while the marquee is off-screen — the
  // animation is purely decorative, so a paused compositor layer costs
  // nothing on low-end phones and the strip resumes exactly where it left
  // off the moment it scrolls back into view.
  useLayoutEffect(() => {
    const drift = driftRef.current;
    if (!drift) return;
    const pause = (paused: boolean) => {
      drift.style.animationPlayState = paused ? "paused" : "running";
    };
    const io = new IntersectionObserver(
      (entries) => pause(!entries.some((e) => e.isIntersecting)),
      { rootMargin: "15% 0px" },
    );
    io.observe(drift);
    return () => io.disconnect();
  }, []);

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
        // `.editorial-crop` contains the oversized type with `overflow-x: clip`
        // — a controlled editorial crop that never creates a scroll container,
        // never expands the document and never shows a horizontal scrollbar.
        // The soft edge mask makes the crop read as deliberate: words enter and
        // leave through a fade rather than being sliced by a hard edge.
        "editorial-crop pointer-events-none relative select-none py-10 md:py-14",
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
