import { useLayoutEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { Section } from "./Section";

const principles = [
  {
    title: "Research",
    description: "Understand the problem before proposing the solution.",
    tags: ["Market Research", "Competitive Analysis", "Research Operations"],
  },
  {
    title: "Analysis",
    description: "Turn information into structured insight.",
    tags: ["Financial Analysis", "Data Interpretation", "Business Reporting"],
  },
  {
    title: "Strategy",
    description: "Connect analysis with business decisions.",
    tags: ["Business Analysis", "Stakeholder Management", "Business AI"],
  },
  {
    title: "Execution",
    description: "Translate ideas into practical action.",
    tags: ["Process Coordination", "Event Operations", "Leadership"],
  },
];

/**
 * How I think — the four steps as a single sequence.
 *
 * The section is one connected run, not four detached cards: a rail draws
 * through the list as it is read, each step is numbered, and the entry
 * currently in the reading zone lights its node. Everything is scrubbed, so
 * scrolling back up retracts the rail and unwinds each step in reverse.
 */
export function HowIThink() {
  const listRef = useRef<HTMLOListElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  // The rail draws through the sequence as it is read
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
          start: "top 80%",
          end: "bottom 62%",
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

  // One scrubbed window per step, plus a focus state while it is being read
  useLayoutEffect(() => {
    if (prefersReduced) return;
    const list = listRef.current;
    if (!list) return;

    const items = Array.from(list.children) as HTMLElement[];
    const cleanups: Array<() => void> = [];

    for (const item of items) {
      const title = item.querySelector("[data-row-title]");
      const desc = item.querySelector("[data-row-desc]");
      const tags = item.querySelector("[data-row-tags]");
      const node = item.querySelector("[data-node]");
      const step = item.querySelector("[data-step]");

      const setFocus = (focused: boolean) => {
        node?.classList.toggle("journey-node-active", focused);
        step?.classList.toggle("step-index-active", focused);
      };

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: item,
          start: "top 92%",
          end: "top 56%",
          scrub: 0.5,
          invalidateOnRefresh: true,
        },
      });
      tl.fromTo(title, { x: -22 }, { x: 0, duration: 0.8, ease: "power3.out" }, 0)
        .fromTo(
          desc,
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7, ease: "power2.out" },
          0.12,
        )
        .fromTo(
          tags,
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, ease: "power2.out" },
          0.24,
        );

      const focus = ScrollTrigger.create({
        trigger: item,
        start: "top 70%",
        end: "bottom 35%",
        onToggle: (self) => setFocus(self.isActive),
        onRefresh: (self) => setFocus(self.isActive),
      });
      setFocus(focus.isActive);

      cleanups.push(() => {
        tl.scrollTrigger?.kill();
        tl.kill();
        focus.kill();
        setFocus(false);
      });
    }

    return () => {
      for (const cleanup of cleanups) cleanup();
    };
  }, [prefersReduced]);

  return (
    <Section
      id="think"
      index="02"
      eyebrow="Perspective"
      title={
        <>
          How I{" "}
          <span className="font-display font-normal italic text-cool">
            think.
          </span>
        </>
      }
    >
      <ol ref={listRef} className="relative border-t border-ink/10">
        {/* The sequence rail — draws through the four steps as they are read */}
        <div
          aria-hidden="true"
          className="absolute top-0 bottom-0 left-[3px] w-px bg-ink/10"
        >
          <div
            ref={lineRef}
            className="h-full w-full origin-top bg-primary"
            style={{ transform: "scaleY(0)" }}
          />
        </div>

        {principles.map((principle, i) => (
          <li
            key={principle.title}
            className="group relative border-b border-ink/10"
          >
            <span
              data-node
              aria-hidden="true"
              className="journey-node absolute top-[46px] -left-[1px] h-2 w-2 rounded-full border border-primary/40 bg-background transition-all duration-300"
            />
            <div className="grid items-baseline gap-5 py-10 pl-7 md:grid-cols-12 md:gap-8 md:py-12 sm:pl-9">
              <div className="flex items-baseline gap-4 md:col-span-5">
                <span
                  data-step
                  aria-hidden="true"
                  className="step-index font-display text-lg italic leading-none text-bronze/45"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3
                  data-row-title
                  className="text-2xl font-bold tracking-tight text-foreground transition-transform duration-300 group-hover:translate-x-1 sm:text-3xl"
                >
                  {principle.title}
                </h3>
              </div>

              <p
                data-row-desc
                className="text-[15px] leading-relaxed text-ink-muted md:col-span-4"
              >
                {principle.description}
              </p>

              <ul
                data-row-tags
                className="flex flex-wrap gap-x-6 gap-y-2.5 md:col-span-3 md:justify-end"
              >
                {principle.tags.map((tag) => (
                  <li
                    key={tag}
                    className="link-underline cursor-default text-[12.5px] font-medium text-ink-soft transition-colors duration-300 group-hover:text-foreground"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
