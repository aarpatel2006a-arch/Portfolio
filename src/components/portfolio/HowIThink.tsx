import { useLayoutEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { Section } from "./Section";
import { TileVisual, type TileKind } from "./TileVisual";

const principles: {
  title: string;
  description: string;
  tags: string[];
  visual: TileKind;
}[] = [
  {
    title: "Research",
    description: "Understand the problem before proposing the solution.",
    tags: ["Market Research", "Competitive Analysis", "Research Operations"],
    visual: "research",
  },
  {
    title: "Analysis",
    description: "Turn information into structured insight.",
    tags: ["Financial Analysis", "Data Interpretation", "Business Reporting"],
    visual: "finance",
  },
  {
    title: "Strategy",
    description: "Connect analysis with business decisions.",
    tags: ["Business Analysis", "Stakeholder Management", "Business AI"],
    visual: "strategy",
  },
  {
    title: "Execution",
    description: "Translate ideas into practical action.",
    tags: ["Process Coordination", "Event Operations", "Leadership"],
    visual: "operations",
  },
];

export function HowIThink() {
  const listRef = useRef<HTMLOListElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  // One scrubbed window per principle: the row resolves from the top down and
  // unwinds in exactly the same order when the scroll reverses.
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
      const visual = item.querySelector("[data-row-visual]");

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: item,
          start: "top 90%",
          end: "top 52%",
          scrub: 0.5,
          invalidateOnRefresh: true,
        },
      });
      tl.fromTo(item, { opacity: 0.25 }, { opacity: 1, duration: 0.7, ease: "none" }, 0)
        .fromTo(
          title,
          { x: -22 },
          { x: 0, duration: 0.8, ease: "power3.out" },
          0,
        )
        .fromTo(
          desc,
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7, ease: "power2.out" },
          0.12,
        )
        .fromTo(
          visual,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" },
          0.2,
        )
        .fromTo(
          tags,
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, ease: "power2.out" },
          0.3,
        );

      cleanups.push(() => {
        tl.scrollTrigger?.kill();
        tl.kill();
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
      <ol ref={listRef} className="border-t border-ink/10">
        {principles.map((principle) => (
          <li key={principle.title} className="group border-b border-ink/10">
            <div className="grid items-center gap-6 py-10 md:grid-cols-12 md:gap-8 md:py-11">
              <h3
                data-row-title
                className="text-2xl font-bold tracking-tight text-foreground transition-transform duration-300 group-hover:translate-x-1 md:col-span-3 sm:text-3xl"
              >
                {principle.title}
              </h3>

              <p
                data-row-desc
                className="max-w-md text-[15px] leading-relaxed text-ink-muted md:col-span-4"
              >
                {principle.description}
              </p>

              <div
                data-row-visual
                className="relative aspect-[4/3] w-full border border-ink/10 bg-card/40 md:col-span-3"
              >
                <TileVisual kind={principle.visual} compact inset="10%" />
              </div>

              <ul
                data-row-tags
                className="flex flex-wrap gap-x-6 gap-y-2.5 md:col-span-2 md:justify-end"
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
