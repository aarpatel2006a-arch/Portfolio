import { useLayoutEffect, useRef } from "react";
import { interests } from "@/data/personal";
import { gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

/**
 * The professional method, expressed as a typographic sequence:
 * RESEARCH → ANALYSIS → STRATEGY → EXECUTION.
 * One scrubbed progress bar draws across the chain as it is read, and each
 * stage settles into place in the same scroll window — fully reversible.
 */
const method = [
  { index: "01", label: "Research" },
  { index: "02", label: "Analysis" },
  { index: "03", label: "Strategy" },
  { index: "04", label: "Execution" },
] as const;

export function About() {
  const methodRef = useRef<HTMLDivElement>(null);
  const methodLineRef = useRef<HTMLDivElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  // One scrubbed window drives the whole method strip: the stages settle in
  // sequence while the connecting line draws across — and both rewind in
  // exactly the same motion when the user scrolls back up.
  useLayoutEffect(() => {
    if (prefersReduced) return;
    const wrap = methodRef.current;
    const line = methodLineRef.current;
    if (!wrap || !line) return;

    const stages = Array.from(wrap.querySelectorAll<HTMLElement>("[data-method-stage]"));

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: wrap,
        start: "top 88%",
        end: "top 52%",
        scrub: 0.6,
        invalidateOnRefresh: true,
      },
    });

    tl.fromTo(
      line,
      { scaleX: 0 },
      { scaleX: 1, duration: 2.4, ease: "none" },
      0,
    );
    stages.forEach((stage, i) => {
      tl.fromTo(
        stage,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" },
        0.1 + i * 0.55,
      );
      // the thin node above each stage fills as the line passes it
      tl.fromTo(
        stage.querySelector("[data-method-node]"),
        { scale: 0 },
        { scale: 1, duration: 0.3, ease: "back.out(2)" },
        0.08 + i * 0.55,
      );
    });

    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, [prefersReduced]);

  return (
    <Section
      id="about"
      index="01"
      eyebrow="About"
      title={
        <>
          I work where research meets{" "}
          <span className="font-display font-normal italic text-cool">
            decision making.
          </span>
        </>
      }
    >
      <div className="grid gap-12 md:grid-cols-12 md:gap-8">
        {/* Narrative */}
        <div className="md:col-span-8 md:col-start-5">
          <Reveal>
            <div className="space-y-6 text-[15.5px] leading-relaxed text-ink-soft md:text-[17px]">
              <p className="text-xl font-semibold leading-snug tracking-tight text-foreground md:text-2xl">
                Aaryan Patel is a Business Administration professional
                specializing in Banking and Finance — combining analytical
                rigor with practical exposure to research, operations, and
                strategic thinking.
              </p>
              <p>
                With a foundation in financial management, banking operations,
                and business analytics, Aaryan approaches professional challenges
                with structured thinking and data-driven decision-making. From
                conducting systematic research at the Indian Council of Social
                Science Research to analyzing market trends at Investvia, every
                experience reinforces a commitment to turning information into
                actionable insight.
              </p>
              <p>
                The approach is simple: understand the problem before proposing
                a solution, analyze with discipline, and execute with precision.
                Whether it&apos;s market research, financial analysis, competitive
                intelligence, or operational coordination — the goal is always
                the same: better decisions.
              </p>
            </div>
          </Reveal>
        </div>
      </div>

      {/* ── The method — one typographic chain, drawn as it is read ── */}
      <div ref={methodRef} className="mt-20 md:mt-28">
        <Reveal>
          <p className="eyebrow mb-10 flex items-center gap-3">
            <span className="inline-block h-px w-8 bg-ink/25" aria-hidden="true" />
            The approach
          </p>
        </Reveal>

        <div className="relative">
          {/* the connecting line the four stages hang from */}
          <div
            aria-hidden="true"
            className="absolute top-[5px] left-0 hidden h-px w-full bg-ink/10 sm:block"
          >
            <div
              ref={methodLineRef}
              className="h-full w-full origin-left bg-primary"
              style={{ transform: "scaleX(0)" }}
            />
          </div>

          <ol className="grid gap-x-8 gap-y-10 sm:grid-cols-4">
            {method.map((stage) => (
              <li
                key={stage.index}
                data-method-stage
                className="relative sm:pt-8"
              >
                <span
                  data-method-node
                  aria-hidden="true"
                  className="absolute top-0 left-0 hidden h-[11px] w-[11px] rounded-full border border-primary/40 bg-background sm:block"
                />
                <div className="flex items-baseline gap-3 sm:block">
                  <span
                    aria-hidden="true"
                    className="font-display text-lg italic leading-none text-bronze/60"
                  >
                    {stage.index}
                  </span>
                  <p className="mt-0 text-lg font-bold tracking-tight text-foreground sm:mt-3 sm:text-xl">
                    {stage.label}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Interests */}
      <Reveal delay={0.1}>
        <div className="mt-16 md:mt-20">
          <p className="eyebrow mb-5">Specializing in</p>
          <ul className="flex flex-wrap gap-x-7 gap-y-3">
            {interests.map((interest) => (
              <li
                key={interest}
                className="link-underline cursor-default text-[13.5px] font-medium text-ink-soft transition-colors duration-300 hover:text-foreground"
              >
                {interest}
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </Section>
  );
}
