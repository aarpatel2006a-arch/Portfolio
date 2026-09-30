import { useLayoutEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { AnimatedText } from "./AnimatedText";
import { Reveal } from "./Reveal";

type SectionProps = {
  id: string;
  /** Editorial chapter numeral — e.g. "04" — rendered as a large "04 / EYEBROW"
   *  identifier that opens the section, plus an oversized drifting ghost
   *  behind it. */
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
  /**
   * Sub-section variant — no chapter numeral, tightened vertical rhythm and
   * a shorter top rule. Used when a smaller block (Education, Verified
   * figures, Resume) folds into a parent chapter instead of standing alone.
   */
  sub?: boolean;
};

/** Hairline rule that draws across as the section enters — and retracts in
 *  the same motion when the section leaves again. */
function SectionRule({ sub }: { sub?: boolean }) {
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
      className={cn(
        "absolute left-1/2 h-px w-[min(200px,40vw)] -translate-x-1/2",
        sub ? "top-2" : "top-0",
      )}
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
  sub = false,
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
      data-section={id}
      className={cn(
        "relative scroll-mt-20 overflow-x-clip",
        sub ? "py-14 md:py-16" : "py-24 md:py-32",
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
      <SectionRule sub={sub} />
      <div
        className={cn(
          "relative z-10 mx-auto px-5 sm:px-8",
          wide ? "max-w-[1360px]" : "max-w-[1240px]",
        )}
      >
        <div className={cn("md:grid md:grid-cols-12 md:gap-8", sub ? "mb-8" : "mb-14 md:mb-20")}>
          <div className="md:col-span-3">
            <Reveal>
              <p
                className={cn(
                  "flex items-baseline gap-3",
                  sub ? "eyebrow" : "",
                )}
              >
                {index ? (
                  <span
                    className={cn(
                      "font-display italic leading-none text-bronze",
                      sub
                        ? "text-[0.9375rem]"
                        : "text-[clamp(1.6rem,3vw,2.4rem)]",
                    )}
                  >
                    {index}
                  </span>
                ) : null}
                <span
                  aria-hidden="true"
                  className={cn(
                    "inline-block bg-ink/25",
                    sub ? "h-px w-6" : "h-px w-10",
                  )}
                />
                <span
                  className={cn(
                    sub
                      ? "eyebrow"
                      : "text-[12px] font-semibold uppercase tracking-[0.24em] text-ink-soft",
                  )}
                >
                  {eyebrow}
                </span>
              </p>
            </Reveal>
          </div>
          {title || intro ? (
            <div className="mt-6 md:col-span-9 md:mt-0">
              {title ? (
                <AnimatedText
                  as="h2"
                  delay={0.08}
                  stagger={0.06}
                  className="max-w-4xl text-[clamp(2.25rem,5.2vw,4.25rem)] font-bold leading-[1.05] tracking-[-0.04em] text-foreground"
                >
                  {title}
                </AnimatedText>
              ) : null}
              {intro ? (
                <Reveal delay={0.2}>
                  <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-ink-soft md:text-[17px]">
                    {intro}
                  </p>
                </Reveal>
              ) : null}
            </div>
          ) : null}
        </div>
        {children}
      </div>
    </section>
  );
}
