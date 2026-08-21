import { useLayoutEffect, useRef } from "react";
import { journey, roles, type Role } from "@/data/experience";
import { gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

function RoleRow({ role }: { role: Role }) {
  const listRef = useRef<HTMLUListElement>(null);
  const metaRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  useLayoutEffect(() => {
    if (prefersReduced) return;
    const list = listRef.current;
    const meta = metaRef.current;
    const body = bodyRef.current;
    if (!list && !meta && !body) return;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: meta?.parentElement,
        start: "top 82%",
        once: true,
      },
    });

    if (meta) {
      tl.fromTo(meta, { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.7, ease: "power3.out" }, 0);
    }
    if (body) {
      tl.fromTo(body, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" }, 0.1);
    }
    if (list) {
      tl.fromTo(
        list.children,
        { opacity: 0, x: -14 },
        { opacity: 1, x: 0, duration: 0.55, stagger: 0.06, ease: "power2.out" },
        0.25,
      );
    }

    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, [prefersReduced]);

  return (
    <Reveal>
      <article className="group grid gap-6 py-10 md:grid-cols-12 md:gap-8 md:py-12">
        {/* Meta */}
        <div ref={metaRef} className="md:col-span-3">
          <p className="eyebrow">{role.type}</p>
          <p className="mt-3 text-lg font-bold tracking-tight text-foreground">
            {role.company}
          </p>
          <p className="mt-1.5 text-[12.5px] text-ink-muted">{role.period}</p>
          <p className="mt-0.5 text-[12.5px] text-ink-muted">{role.location}</p>
        </div>

        {/* Body */}
        <div ref={bodyRef} className="md:col-span-9">
          <h3 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {role.title}
          </h3>
          <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-ink-soft">
            {role.summary}
          </p>

          <div className="mt-7">
            <p className="eyebrow mb-4">What I did</p>
            <ul
              ref={listRef}
              className="grid gap-x-10 gap-y-3 sm:grid-cols-2"
            >
              {role.responsibilities.map((responsibility) => (
                <li
                  key={responsibility}
                  className="flex items-start gap-3 text-[13.5px] leading-relaxed text-ink-soft"
                >
                  <span
                    className="mt-[0.55em] h-px w-4 shrink-0 bg-bronze/70"
                    aria-hidden="true"
                  />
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
        { opacity: 0.45, x: 18 },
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
      eyebrow="Experience"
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

        <div ref={railRef} className="relative pl-7 sm:pl-9">
          {/* rail */}
          <div
            aria-hidden="true"
            className="absolute bottom-2 left-[3px] top-2 w-px bg-ink/10 sm:left-[5px]"
          >
            <div
              ref={lineRef}
              className="h-full w-full origin-top bg-primary"
              style={{ transform: "scaleY(0)" }}
            />
          </div>

          <ol ref={listRef} className="space-y-14">
            {journey.map((entry) => (
              <li key={entry.id} className="relative">
                <span
                  data-node
                  aria-hidden="true"
                  className="journey-node absolute -left-7 top-2 h-2 w-2 rounded-full border border-primary/40 bg-background transition-all duration-300 sm:-left-9 sm:h-2.5 sm:w-2.5"
                />
                <div className="grid gap-2 md:grid-cols-12 md:gap-6">
                  <p
                    data-journey-label
                    className="font-display text-2xl italic leading-none text-ink-muted transition-colors duration-300 md:col-span-3"
                  >
                    {entry.period}
                  </p>
                  <div className="md:col-span-9">
                    <h3 className="text-lg font-bold tracking-tight text-foreground">
                      {entry.label}
                    </h3>
                    <p className="mt-2 max-w-2xl text-[14.5px] leading-relaxed text-ink-soft">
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
      <div className="divide-y divide-ink/10 border-y border-ink/10">
        {roles.map((role) => (
          <RoleRow key={role.id} role={role} />
        ))}
      </div>
    </Section>
  );
}
