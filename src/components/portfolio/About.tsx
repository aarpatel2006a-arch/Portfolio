import { useLayoutEffect, useRef } from "react";
import { interests } from "@/data/personal";
import { gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

/**
 * The professional method — RESEARCH → ANALYSIS → STRATEGY → EXECUTION —
 * as one connected visual narrative.
 *
 * Each stage is a scrubbed window: as a stage crosses the reading zone its
 * typography scales up and darkens, its node fills, and its description and
 * tags resolve. Scroll on and the emphasis hands over to the next stage;
 * scroll back and it hands over to the previous one. No stage is ever
 * destroyed — every stage always keeps its content readable (dimmed stages
 * sit at 0.55 opacity, never hidden).
 */
const stages = [
  {
    index: "01",
    title: "Research",
    description: "Understand the problem before proposing the solution.",
    tags: ["Market Research", "Competitive Analysis", "Research Operations"],
  },
  {
    index: "02",
    title: "Analysis",
    description: "Turn information into structured insight.",
    tags: ["Financial Analysis", "Data Interpretation", "Business Reporting"],
  },
  {
    index: "03",
    title: "Strategy",
    description: "Connect analysis with business decisions.",
    tags: ["Business Analysis", "Stakeholder Management", "Business AI"],
  },
  {
    index: "04",
    title: "Execution",
    description: "Translate ideas into practical action.",
    tags: ["Process Coordination", "Event Operations", "Leadership"],
  },
] as const;

export function About() {
  const listRef = useRef<HTMLOListElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  // The spine draws through the four stages as the narrative is read.
  useLayoutEffect(() => {
    if (prefersReduced) return;
    const list = listRef.current;
    const line = lineRef.current;
    if (!list || !line) return;

    const tween = gsap.fromTo(
      line,
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: "none",
        scrollTrigger: {
          trigger: list,
          start: "top 78%",
          end: "bottom 60%",
          scrub: 0.5,
          invalidateOnRefresh: true,
        },
      },
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [prefersReduced]);

  // One scrubbed emphasis window per stage: typography grows as the stage
  // takes focus and recedes as it hands over — fully reversible.
  useLayoutEffect(() => {
    if (prefersReduced) return;
    const list = listRef.current;
    if (!list) return;
    const items = Array.from(list.children) as HTMLElement[];
    const cleanups: Array<() => void> = [];

    items.forEach((item) => {
      const node = item.querySelector("[data-node]");
      const title = item.querySelector("[data-stage-title]");
      const desc = item.querySelector("[data-stage-desc]");
      const tags = item.querySelector("[data-stage-tags]");

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: item,
          start: "top 78%",
          end: "top 38%",
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });
      tl.fromTo(item, { opacity: 0.55 }, { opacity: 1, duration: 0.7, ease: "power2.out" }, 0)
        .fromTo(
          title,
          { scale: 0.92, x: -14, color: "var(--ink-muted)" },
          { scale: 1, x: 0, color: "var(--ink)", duration: 0.7, ease: "power3.out" },
          0,
        )
        .fromTo(desc, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "power2.out" }, 0.15)
        .fromTo(tags, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "power2.out" }, 0.25);
      if (node) {
        tl.fromTo(
          node,
          { scale: 0.4, backgroundColor: "rgba(247,244,238,1)" },
          { scale: 1, backgroundColor: "rgba(36,54,77,1)", duration: 0.5, ease: "back.out(2)" },
          0,
        );
      }

      cleanups.push(() => {
        tl.scrollTrigger?.kill();
        tl.kill();
      });
    });

    return () => {
      for (const cleanup of cleanups) cleanup();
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

      {/* ── The method — one narrative, four stages, emphasis moves with scroll ── */}
      <div className="mt-20 md:mt-28">
        <Reveal>
          <p className="eyebrow mb-10 flex items-center gap-3">
            <span className="inline-block h-px w-8 bg-ink/25" aria-hidden="true" />
            The approach
          </p>
        </Reveal>

        <ol ref={listRef} className="relative">
          {/* the spine the four stages hang from */}
          <div
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-[3px] w-px bg-ink/10 sm:left-[5px]"
          >
            <div
              ref={lineRef}
              className="h-full w-full origin-top bg-primary"
              style={{ transform: "scaleY(0)" }}
            />
          </div>

          {stages.map((stage) => (
            <li
              key={stage.index}
              className="relative border-b border-ink/10 py-9 pl-7 sm:pl-9 md:py-12"
            >
              <span
                data-node
                aria-hidden="true"
                className="absolute top-[3.1rem] -left-[1px] h-2.5 w-2.5 rounded-full border border-primary/40 bg-background sm:top-[3.6rem]"
              />
              <div className="grid items-baseline gap-4 md:grid-cols-12 md:gap-8">
                <div className="flex items-baseline gap-4 md:col-span-5">
                  <span
                    aria-hidden="true"
                    className="font-display text-lg italic leading-none text-bronze/60"
                  >
                    {stage.index}
                  </span>
                  <h3
                    data-stage-title
                    className="origin-left text-3xl font-bold tracking-tight text-ink-muted will-change-transform sm:text-4xl md:text-[3.4rem] md:leading-[1.02]"
                  >
                    {stage.title}
                  </h3>
                </div>

                <p
                  data-stage-desc
                  className="text-[15px] leading-relaxed text-ink-soft md:col-span-4"
                >
                  {stage.description}
                </p>

                <ul
                  data-stage-tags
                  className="flex flex-wrap gap-x-6 gap-y-2.5 md:col-span-3 md:justify-end"
                >
                  {stage.tags.map((tag) => (
                    <li
                      key={tag}
                      className="link-underline cursor-default text-[12.5px] font-medium text-ink-soft transition-colors duration-300 hover:text-foreground"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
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
