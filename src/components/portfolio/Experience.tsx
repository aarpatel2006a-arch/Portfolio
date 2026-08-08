import { Check, MapPin } from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import { journey, roles, type Role } from "@/data/experience";
import { gsap } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

const categoryTone: Record<Role["id"], string> = {
  investvia: "bg-primary/10 text-primary",
  icssr: "bg-indigo-500/10 text-indigo-600",
  "sage-university": "bg-sky-500/10 text-sky-600",
};

function RoleCard({ role, index }: { role: Role; index: number }) {
  const listRef = useRef<HTMLUListElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  useLayoutEffect(() => {
    if (prefersReduced) return;
    const list = listRef.current;
    if (!list) return;
    const tween = gsap.fromTo(
      list.children,
      { opacity: 0, x: -14 },
      {
        opacity: 1,
        x: 0,
        duration: 0.55,
        stagger: 0.09,
        ease: "power2.out",
        scrollTrigger: {
          trigger: list,
          start: "top 85%",
          once: true,
        },
      },
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [prefersReduced]);

  return (
    <Reveal delay={index * 0.06}>
      <article className="glass glass-hover relative overflow-hidden rounded-3xl p-7 sm:p-9">
        <span
          aria-hidden="true"
          className="absolute -right-6 -top-8 select-none font-display text-[7rem] italic leading-none text-ink/[0.045]"
        >
          {String(index + 1).padStart(2, "0")}
        </span>

        <div className="relative">
          <div className="flex flex-wrap items-center gap-3">
            <span className="eyebrow">{role.type}</span>
            <span
              className={cn(
                "rounded-full px-3 py-1 text-[11px] font-semibold",
                categoryTone[role.id],
              )}
            >
              {role.company}
            </span>
          </div>

          <div className="mt-4 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
            <h3 className="text-2xl font-semibold tracking-tight text-foreground sm:text-[1.7rem]">
              {role.title}
            </h3>
            <p className="text-sm font-medium text-ink-muted">{role.period}</p>
          </div>

          <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-ink-muted">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            {role.location}
          </p>

          <p className="mt-5 max-w-3xl text-[15px] leading-relaxed text-ink-soft">
            {role.summary}
          </p>

          <div className="mt-6 border-t border-ink/8 pt-6">
            <p className="eyebrow mb-4">What I did</p>
            <ul ref={listRef} className="grid gap-3 sm:grid-cols-2">
              {role.responsibilities.map((responsibility) => (
                <li
                  key={responsibility}
                  className="flex items-start gap-3 text-[13.5px] leading-relaxed text-ink-soft"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10">
                    <Check className="h-3 w-3 text-primary" aria-hidden="true" />
                  </span>
                  {responsibility}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

export function Experience() {
  const railRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  // draw the rail as the journey scrolls into view
  useLayoutEffect(() => {
    if (prefersReduced) return;
    const line = lineRef.current;
    const rail = railRef.current;
    if (!line || !rail) return;

    const tween = gsap.fromTo(
      line,
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: "none",
        scrollTrigger: {
          trigger: rail,
          start: "top 72%",
          end: "bottom 55%",
          scrub: 0.4,
        },
      },
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [prefersReduced]);

  // activate nodes as they enter the viewport
  useLayoutEffect(() => {
    if (prefersReduced) return;
    const list = listRef.current;
    if (!list) return;
    const triggers: gsap.core.Tween[] = [];
    const items = Array.from(list.children) as HTMLElement[];

    items.forEach((item) => {
      const node = item.querySelector("[data-node]") as HTMLElement | null;
      const label = item.querySelector("[data-journey-label]") as HTMLElement | null;
      const tween = gsap.fromTo(
        item,
        { opacity: 0.45, x: 22 },
        {
          opacity: 1,
          x: 0,
          duration: 0.7,
          ease: "power2.out",
          scrollTrigger: {
            trigger: item,
            start: "top 82%",
            once: true,
            onEnter: () => {
              node?.classList.add("journey-node-active");
              label?.classList.add("text-primary");
            },
            onLeaveBack: () => {
              node?.classList.remove("journey-node-active");
              label?.classList.remove("text-primary");
            },
          },
        },
      );
      triggers.push(tween);
    });

    return () => {
      for (const t of triggers) {
        t.scrollTrigger?.kill();
        t.kill();
      }
    };
  }, [prefersReduced]);

  return (
    <Section
      id="experience"
      eyebrow="Experience · Act 04"
      title={
        <>
          Where the skills were{" "}
          <span className="font-display font-normal italic text-cool">
            applied.
          </span>
        </>
      }
      intro="Research discipline, analytical support and live leadership — three environments, one through-line: structure turns effort into outcomes."
    >
      {/* ── Journey timeline ── */}
      <div className="mb-20">
        <Reveal>
          <p className="eyebrow mb-10 flex items-center gap-3">
            <span className="inline-block h-px w-8 bg-ink/25" aria-hidden="true" />
            Professional journey
          </p>
        </Reveal>

        <div ref={railRef} className="relative pl-6 sm:pl-8">
          {/* rail */}
          <div
            aria-hidden="true"
            className="absolute bottom-2 left-[5px] top-2 w-px bg-ink/10 sm:left-[9px]"
          >
            <div
              ref={lineRef}
              className="h-full w-full origin-top bg-gradient-to-b from-primary via-sky-500 to-primary/40"
              style={{ transform: "scaleY(0)" }}
            />
          </div>

          <ol ref={listRef} className="space-y-14">
            {journey.map((entry) => (
              <li key={entry.id} className="relative">
                <span
                  data-node
                  aria-hidden="true"
                  className="journey-node absolute -left-6 top-1.5 h-2.5 w-2.5 rounded-full border-2 border-primary/40 bg-background transition-all duration-300 sm:-left-8 sm:h-3.5 sm:w-3.5"
                />
                <div className="grid gap-2 md:grid-cols-12 md:gap-6">
                  <p
                    data-journey-label
                    className="md:col-span-3 text-sm font-semibold uppercase tracking-wide text-ink-muted transition-colors duration-300"
                  >
                    {entry.period}
                  </p>
                  <div className="md:col-span-9">
                    <h3 className="text-lg font-semibold tracking-tight text-foreground">
                      {entry.label}
                    </h3>
                    <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-ink-soft">
                      {entry.description}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* ── Roles ── */}
      <div className="space-y-8">
        {roles.map((role, i) => (
          <RoleCard key={role.id} role={role} index={i} />
        ))}
      </div>
    </Section>
  );
}
