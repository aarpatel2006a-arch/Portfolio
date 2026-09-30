import { useLayoutEffect, useRef } from "react";
import { journey, roles, type Role } from "@/data/experience";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useMediaQuery } from "@/hooks/use-media-query";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { Reveal } from "./Reveal";
import { Section } from "./Section";
import { JourneyChart } from "./TileArtwork";
import { TileVisual } from "./TileVisual";

/**
 * One entry of the sequential editorial timeline: an oversized index numeral,
 * the employer, the role and its record — separated by hairline rules, each
 * entering with a strong typographic transition (clip-path mask + settle) that
 * is scrubbed, so it both assembles and disassembles with the scroll.
 */
function RoleRow({ role, index }: { role: Role; index: number }) {
  const articleRef = useRef<HTMLElement>(null);
  const numeralRef = useRef<HTMLSpanElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  useLayoutEffect(() => {
    if (prefersReduced) return;
    const article = articleRef.current;
    const numeral = numeralRef.current;
    if (!article) return;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: article,
        start: "top 90%",
        end: "top 46%",
        scrub: 0.6,
        invalidateOnRefresh: true,
      },
    });

    // The whole entry un-veils
    tl.fromTo(
      article,
      { clipPath: "inset(8% 0% 8% 0%)", opacity: 0.4 },
      {
        clipPath: "inset(0% 0% 0% 0%)",
        opacity: 1,
        duration: 0.9,
        ease: "power4.out",
      },
      0,
    );

    // The numeral rises with weight
    if (numeral) {
      tl.fromTo(
        numeral,
        { yPercent: 30, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.7, ease: "power3.out" },
        0.05,
      );
    }

    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, [prefersReduced]);

  return (
    <article
      ref={articleRef}
      className="group relative grid gap-x-8 gap-y-6 border-b border-ink/10 py-12 md:grid-cols-12 md:py-16"
    >
      {/* Oversized sequential numeral — the chapter marker */}
      <div className="md:col-span-2">
        <span
          ref={numeralRef}
          aria-hidden="true"
          className="font-display text-[clamp(3.5rem,6vw,5.5rem)] italic leading-[0.8] text-bronze/25 transition-colors duration-500 select-none group-hover:text-bronze/50"
        >
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>

      {/* Meta — large company typography, small supporting record */}
      <div className="md:col-span-3">
        <p className="eyebrow">{role.type}</p>
        <h3 className="mt-3 text-[1.75rem] leading-[1.05] font-bold tracking-[-0.03em] text-foreground md:text-[2.1rem]">
          {role.company}
        </h3>
        <p className="mt-2.5 text-[15px] font-semibold text-foreground">
          {role.title}
        </p>
        <p className="mt-3 text-[12.5px] text-ink-muted">{role.period}</p>
        <p className="text-[12.5px] text-ink-muted">{role.location}</p>
      </div>

      {/* Body */}
      <div className="md:col-span-7">
        <p className="max-w-3xl text-[15px] leading-relaxed text-ink-soft">
          {role.summary}
        </p>

        <div className="mt-7">
          <p className="eyebrow mb-4">What I did</p>
          <ul className="grid gap-x-10 gap-y-3 sm:grid-cols-2">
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

        {/* What the role built — the capabilities it developed (verified
            against the responsibilities above) */}
        <div className="mt-7 border-t border-ink/10 pt-5">
          <p className="eyebrow mb-3">What it built</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {role.skills.map((skill) => (
              <li
                key={skill}
                className="text-[12.5px] font-medium text-ink-soft"
              >
                <span className="link-underline cursor-default">{skill}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}

export function Experience() {
  const railRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const prefersReduced = usePrefersReducedMotion();
  // The chart panel is desktop-only, so it is mounted only where it can
  // actually be seen — no hidden, un-observable triggers.
  const showChart = useMediaQuery("(min-width: 1024px)");
  // Hovering a journey entry isolates its bar in the chart, so the narrative
  // list and the plotted record stay locked together.
  const activeEntryRef = useRef<string | null>(null);
  const chartRef = useRef<HTMLDivElement>(null);

  // Draw the rail as the journey scrolls into view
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

  // Progressive journey: scrubbed entrances plus a focus window that lights
  // the active node — and, on desktop, the matching bar in the plotted chart.
  useLayoutEffect(() => {
    if (prefersReduced) return;
    const list = listRef.current;
    if (!list) return;
    const items = Array.from(list.children) as HTMLElement[];
    const cleanups: Array<() => void> = [];

    items.forEach((item) => {
      const node = item.querySelector("[data-node]") as HTMLElement | null;
      const label = item.querySelector("[data-journey-label]") as HTMLElement | null;
      const content = item.querySelector("[data-journey-content]") as HTMLElement | null;

      const setFocus = (focused: boolean) => {
        node?.classList.toggle("journey-node-active", focused);
        label?.classList.toggle("text-primary", focused);
        const id = item.getAttribute("data-journey-id");
        if (id) {
          activeEntryRef.current = focused ? id : null;
          chartRef.current
            ?.querySelectorAll<HTMLElement>("[data-journey-bar]")
            .forEach((bar) => {
              bar.classList.toggle(
                "journey-bar-active",
                focused && bar.getAttribute("data-journey-bar") === id,
              );
            });
        }
      };

      // Scrubbed entrance: the node and label resolve as the entry travels
      // up the viewport, and unwind again if the user scrolls back.
      const reveal = gsap.timeline({
        scrollTrigger: {
          trigger: item,
          start: "top 90%",
          end: "top 56%",
          scrub: 0.5,
          invalidateOnRefresh: true,
        },
      });
      if (node) {
        reveal.fromTo(
          node,
          { scale: 0, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(1.8)" },
          0,
        );
      }
      reveal.fromTo(
        item,
        { opacity: 0.35, x: 18 },
        { opacity: 1, x: 0, duration: 0.8, ease: "power3.out" },
        0.08,
      );
      if (content) {
        reveal.fromTo(
          content,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" },
          0.18,
        );
      }

      // Scrubbed focus window — toggles cleanly in both scroll directions
      const focus = ScrollTrigger.create({
        trigger: item,
        start: "top 76%",
        end: "top 24%",
        onToggle: (self) => setFocus(self.isActive),
        onRefresh: (self) => setFocus(self.isActive),
      });
      setFocus(focus.isActive);

      cleanups.push(() => {
        reveal.scrollTrigger?.kill();
        reveal.kill();
        focus.kill();
        setFocus(false);
      });
    });

    return () => {
      for (const cleanup of cleanups) cleanup();
    };
  }, [prefersReduced]);

  return (
    <Section
      id="experience"
      index="04"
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

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div ref={railRef} className="relative pl-7 sm:pl-9 lg:col-span-7">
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
                <li
                  key={entry.id}
                  data-journey-id={entry.id}
                  className="relative"
                >
                  <span
                    data-node
                    aria-hidden="true"
                    className="journey-node absolute -left-7 top-2 h-2 w-2 rounded-full border border-primary/40 bg-background transition-all duration-300 sm:-left-9 sm:h-2.5 sm:w-2.5"
                  />
                  <div data-journey-content className="grid gap-2 md:grid-cols-12 md:gap-6">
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

          {/* The same journey, plotted: each entry's real date span on a year
              axis, labelled with the entries the list shows. */}
          {showChart ? (
            <aside className="lg:col-span-5 lg:self-start lg:sticky lg:top-28">
              <div ref={chartRef} className="relative aspect-[4/3] border border-ink/10 bg-card/40">
                <TileVisual name="journey-chart" inset="3%" interactive={false}>
                  <JourneyChart entries={journey} activeId={null} />
                </TileVisual>
              </div>
            </aside>
          ) : null}
        </div>
      </div>

      {/* ── Roles — the sequential editorial timeline ── */}
      <div className="border-t border-ink/10">
        {roles.map((role, i) => (
          <RoleRow key={role.id} role={role} index={i} />
        ))}
      </div>
    </Section>
  );
}
