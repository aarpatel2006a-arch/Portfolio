import { useLayoutEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { Reveal } from "./Reveal";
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
] as const;

export function HowIThink() {
  const listRef = useRef<HTMLOListElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  // Cinematic sequential reveal: each principle slides in from the left
  // with a progressive horizontal line, building the narrative
  useLayoutEffect(() => {
    if (prefersReduced) return;
    const list = listRef.current;
    if (!list) return;

    const items = Array.from(list.children) as HTMLElement[];
    const tweens = items.map((item, i) => {
      const title = item.querySelector("h3") as HTMLElement | null;
      const desc = item.querySelector("p:not(.eyebrow):not(.text-2xl):not(.text-3xl):not(.text-sm)") as HTMLElement | null;
      const tags = item.querySelector("ul") as HTMLElement | null;

      return gsap.timeline({
        scrollTrigger: {
          trigger: item,
          start: "top 86%",
          once: true,
        },
      })
        .fromTo(item, { opacity: 0, clipPath: "inset(0% 0% 100% 0%)" }, { opacity: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: "power4.out" }, 0)
        .fromTo(title, { x: -24, opacity: 0 }, { x: 0, opacity: 1, duration: 0.65, ease: "power3.out" }, 0.1)
        .fromTo(desc, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, ease: "power2.out" }, 0.2)
        .fromTo(tags, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: "power2.out" }, 0.3);
    });

    return () => {
      for (const t of tweens) {
        t.scrollTrigger?.kill();
        t.kill();
      }
    };
  }, [prefersReduced]);

  return (
    <Section
      id="think"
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
            <div className="grid items-baseline gap-4 py-10 transition-colors duration-300 md:grid-cols-12 md:gap-8 md:py-12">
              <h3 className="text-2xl font-bold tracking-tight text-foreground transition-transform duration-300 group-hover:translate-x-1 md:col-span-5 sm:text-3xl">
                {principle.title}
              </h3>
              <p className="text-[15px] leading-relaxed text-ink-muted md:col-span-4">
                {principle.description}
              </p>
              <ul className="flex flex-wrap gap-x-6 gap-y-2.5 md:col-span-3 md:justify-end">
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
