import { useLayoutEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { AnimatedText } from "./AnimatedText";
import { Reveal } from "./Reveal";

type SectionProps = {
  id: string;
  /** Editorial chapter numeral — e.g. "04" — shown in the eyebrow and as
   *  an oversized drifting ghost behind the section. */
  index?: string;
  eyebrow: string;
  /** Optional section headline. Omit it when the section provides its own
   *  statement typography (e.g. the Contact section's closing statement). */
  title?: ReactNode;
  intro?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Wider container for gallery-style sections. */
  wide?: boolean;
};

/** Hairline rule that draws across as the section enters — and retracts in
 *  the same motion when the section leaves again. */
function SectionRule() {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReduced) return;
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: el,
        start: "top 99%",
        end: "top 64%",
        scrub: 0.5,
        invalidateOnRefresh: true,
      },
    });
    tl.fromTo(el, { scaleX: 0 }, { scaleX: 1, duration: 1, ease: "power2.out" });
    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, [prefersReduced]);

  return (
    <div
      aria-hidden="true"
      className="absolute top-0 left-1/2 h-px w-[min(200px,40vw)] -translate-x-1/2"
    >
      {/* animated on an inner element so GSAP never fights the centring
          transform of the wrapper */}
      <div ref={ref} className="h-px w-full origin-center bg-ink/8" />
    </div>
  );
}

export function Section({
  id,
  index,
  eyebrow,
  title,
  intro,
  children,
  className,
  wide,
}: SectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  // The oversized chapter numeral drifts through the section slower than the
  // page itself — a quiet depth layer that ties the whole scroll into one
  // continuous editorial document. Scrubbed, so it follows the user exactly.
  useLayoutEffect(() => {
    const section = sectionRef.current;
    const ghost = ghostRef.current;
    if (!section || !ghost || prefersReduced) return;

    const tween = gsap.fromTo(
      ghost,
      { yPercent: 30, xPercent: 4 },
      {
        yPercent: -30,
        xPercent: -4,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.6,
        },
      },
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [prefersReduced]);

  return (
    <section
      ref={sectionRef}
      id={id}
      className={cn(
        "relative scroll-mt-20 overflow-x-clip py-24 md:py-32",
        className,
      )}
    >
      {/* Oversized drifting chapter numeral — pure typographic depth layer */}
      {index ? (
        <span
          ref={ghostRef}
          aria-hidden="true"
          className="chapter-ghost pointer-events-none absolute top-14 right-0 z-0 hidden select-none md:block"
        >
          {index}
        </span>
      ) : null}

      {/* Subtle horizontal rule that draws across as the section enters */}
      <SectionRule />
      <div
        className={cn(
          "relative z-10 mx-auto px-5 sm:px-8",
          wide ? "max-w-[1360px]" : "max-w-[1240px]",
        )}
      >
        <div className="mb-14 md:mb-20 md:grid md:grid-cols-12 md:gap-8">
          <div className="md:col-span-3">
            <Reveal>
              <p className="flex items-center gap-3">
                {index ? (
                  <span className="section-index" aria-hidden="true">
                    {index}
                  </span>
                ) : null}
                <span
                  className="inline-block h-px w-10 bg-ink/25"
                  aria-hidden="true"
                />
                <span className="eyebrow">{eyebrow}</span>
              </p>
            </Reveal>
          </div>
          <div className="mt-6 md:col-span-9 md:mt-0">
            <AnimatedText
              as="h2"
              delay={0.08}
              stagger={0.06}
              className="max-w-4xl text-[clamp(2.25rem,5.2vw,4.25rem)] font-bold leading-[1.05] tracking-[-0.04em] text-foreground"
            >
              {title}
            </AnimatedText>
            {intro ? (
              <Reveal delay={0.2}>
                <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-ink-soft md:text-[17px]">
                  {intro}
                </p>
              </Reveal>
            ) : null}
          </div>
        </div>
        {children}
      </div>
    </section>
  );
}
