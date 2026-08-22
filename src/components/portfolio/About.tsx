import { useLayoutEffect, useRef } from "react";
import { interests } from "@/data/personal";
import { gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

const pillars = ["Research", "Analysis", "Strategy", "Execution"] as const;

export function About() {
  const pillarsRef = useRef<HTMLOListElement>(null);
  const statementRef = useRef<HTMLDivElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  // Blur-to-sharp on the main statement — the paragraph reveals
  // through a deblur transition as it enters the viewport
  useLayoutEffect(() => {
    if (prefersReduced) return;
    const el = statementRef.current;
    if (!el) return;

    const tween = gsap.fromTo(
      el,
      { filter: "blur(6px)", opacity: 0, y: 24 },
      {
        filter: "blur(0px)",
        opacity: 1,
        y: 0,
        duration: 1.2,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 86%",
          once: true,
        },
      },
    );

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [prefersReduced]);

  // Progressive pillar reveal: each pillar slides up with subtle rotation
  useLayoutEffect(() => {
    if (prefersReduced) return;
    const list = pillarsRef.current;
    if (!list) return;

    const items = Array.from(list.children) as HTMLElement[];
    const tweens = items.map((item, i) =>
      gsap.fromTo(
        item,
        { opacity: 0, y: 26, scaleX: 0.92, rotateX: -8 },
        {
          opacity: 1,
          y: 0,
          scaleX: 1,
          rotateX: 0,
          duration: 0.9,
          delay: i * 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: item,
            start: "top 88%",
            once: true,
          },
        },
      ),
    );

    return () => {
      for (const t of tweens) {
        t.scrollTrigger?.kill();
        t.kill();
      }
    };
  }, [prefersReduced]);

  return (
    <Section
      id="about"
      eyebrow="About"
      title={
        <>
          A business mind shaped by{" "}
          <span className="font-display font-normal italic text-cool">
            research
          </span>
          , finance and execution.
        </>
      }
    >
      <div className="grid gap-12 md:grid-cols-12 md:gap-8">
        {/* Narrative */}
        <div className="md:col-span-8 md:col-start-5">
          <Reveal>
            <div
              ref={statementRef}
              className="space-y-6 text-[15.5px] leading-relaxed text-ink-soft md:text-[17px]"
            >
              <p className="text-xl font-semibold leading-snug tracking-tight text-foreground md:text-2xl">
                Aaryan Patel is a Business Administration professional
                specializing in Banking and Finance — with hands-on experience
                across business analysis, market research, research operations,
                reporting, process coordination and event management.
              </p>
              <p>
                His work has spanned three worlds that rarely touch: research
                discipline at the Indian Council of Social Science Research,
                analytical support in an investment advisory business, and
                live-event leadership at SAGE University. Together they shaped
                a simple conviction — that structure, evidence and clarity are
                what turn effort into outcomes.
              </p>
              <p>
                He is currently developing expertise in SAP S/4HANA Cloud,
                SAP Business AI and data analytics, and is focused on roles in
                business analysis, consulting, operations, financial services
                and research.
              </p>
            </div>
          </Reveal>

          {/* Thesis strip — progressive pillar reveal with 3D perspective */}
          <Reveal delay={0.12}>
            <div className="mt-14">
              <p className="eyebrow mb-8">The working thesis</p>
              <ol
                ref={pillarsRef}
                className="grid gap-0 border-y border-ink/10 perspective-[800px] sm:grid-cols-4 sm:divide-x sm:divide-ink/10"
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
              <p className="eyebrow mb-5">Open to opportunities in</p>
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
