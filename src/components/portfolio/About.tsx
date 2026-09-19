import { useLayoutEffect, useRef } from "react";
import { interests } from "@/data/personal";
import { gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

const pillars = ["Research", "Analysis", "Strategy", "Execution"] as const;

export function About() {
  const pillarsRef = useRef<HTMLOListElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  // Progressive pillar reveal — scrubbed, so the strip assembles as it
  // travels up the viewport and disassembles again on the way back down.
  useLayoutEffect(() => {
    if (prefersReduced) return;
    const list = pillarsRef.current;
    if (!list) return;

    const items = Array.from(list.children) as HTMLElement[];
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: list,
        start: "top 92%",
        end: "top 56%",
        scrub: 0.5,
        invalidateOnRefresh: true,
      },
    });
    tl.fromTo(
      items,
      { opacity: 0, y: 20 },
      {
        opacity: 1,
        y: 0,
        duration: 1,
        stagger: 0.12,
        ease: "power3.out",
      },
    );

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
          A business mind shaped by finance,{" "}
          <span className="font-display font-normal italic text-cool">
            research
          </span>{" "}
          and execution.
        </>
      }
    >
      <div className="grid gap-12 md:grid-cols-12 md:gap-8">
        {/* Narrative */}
        <div className="md:col-span-8 md:col-start-5">
          <Reveal>              <div
              className="space-y-6 text-[15.5px] leading-relaxed text-ink-soft md:text-[17px]"
            >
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

          {/* Thesis strip — progressive pillar reveal with 3D perspective */}
          <Reveal delay={0.12}>
            <div className="mt-14">
              <p className="eyebrow mb-8">The approach</p>
              <ol
                ref={pillarsRef}
                className="grid gap-0 border-y border-ink/10 sm:grid-cols-4 sm:divide-x sm:divide-ink/10"
              >
                {pillars.map((p) => (
                  <li
                    key={p}
                    className="py-6 sm:px-6 sm:first:pl-0"
                    style={{ transformOrigin: "center bottom" }}
                  >
                    <p className="text-sm font-bold tracking-tight text-foreground">
                      {p}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>

          {/* Interests */}
          <Reveal delay={0.18}>
            <div className="mt-12">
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
        </div>
      </div>
    </Section>
  );
}
