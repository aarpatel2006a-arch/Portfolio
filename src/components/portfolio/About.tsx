import { useLayoutEffect, useRef } from "react";
import { interests } from "@/data/personal";
import { gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

const pillars = ["Design", "Develop", "Deploy", "Deliver"] as const;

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
          A creative developer who builds{" "}
          <span className="font-display font-normal italic text-cool">
            premium
          </span>{" "}
          digital experiences.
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
                Aaryan Patel is a web developer who creates premium digital
                experiences — combining sharp frontend development with editorial
                design sensibility to build websites that convert, communicate,
                and captivate.
              </p>
              <p>
                With a foundation in structured thinking, analytical rigor, and
                strategic communication, Aaryan approaches every web project as
                both an engineering challenge and a design opportunity. The result
                is websites that don&apos;t just function — they communicate
                capability, build trust, and drive business outcomes.
              </p>
              <p>
                From interactive portfolios to conversion-focused landing pages,
                each project is built with modern frameworks (React, TypeScript,
                Vite), cinematic motion design (GSAP, ScrollTrigger), and
                obsessive attention to responsive performance across every device.
              </p>
            </div>
          </Reveal>

          {/* Thesis strip — progressive pillar reveal with 3D perspective */}
          <Reveal delay={0.12}>
            <div className="mt-14">
              <p className="eyebrow mb-8">The approach</p>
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
