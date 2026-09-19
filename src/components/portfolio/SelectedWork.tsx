import { ArrowRight, ArrowUp, ArrowUpRight } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { projects, type Project } from "@/data/projects";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { scrollToSection, scrollToTop } from "@/lib/scroll";
import { useMediaQuery } from "@/hooks/use-media-query";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { Reveal } from "./Reveal";
import { Section } from "./Section";
import { TileVisual, buildTileReveal, type TileKind } from "./TileVisual";

/**
 * Each case study gets its own visual story, chosen for what the work is
 * actually about — finance, operations, strategy, research or systems.
 */
const VISUALS: Record<string, TileKind> = {
  "jpm-quant-research": "finance",
  "goldman-operations": "operations",
  "siemens-project-management": "operations",
  "bcg-strategy-consulting": "strategy",
  "mastercard-advisors": "strategy",
  "tata-esg": "research",
  "deloitte-data-analytics": "finance",
  "sap-s4hana": "tools",
  "sap-business-ai": "tools",
};

function visualFor(project: Project): TileKind {
  return VISUALS[project.id] ?? "finance";
}

/** Builds the five-part case-study narrative from the project data. */
function narrativeItems(project: Project) {
  return [
    {
      label: "Context & problem",
      paras: [project.context, project.problem].filter(Boolean) as string[],
    },
    {
      label: "Research & analysis",
      paras: [project.research, project.analysis].filter(Boolean) as string[],
    },
    { label: "Approach", paras: [project.approach].filter(Boolean) as string[] },
    {
      label: "Solution & outcome",
      paras: [project.solution, project.outcome].filter(Boolean) as string[],
    },
    { label: "What I took away", paras: [project.learnings].filter(Boolean) as string[] },
  ].filter((item) => item.paras.length > 0);
}

function CredentialLink({ onDone }: { onDone?: () => void }) {
  return (
    <a
      href="#credentials"
      data-cursor
      onClick={(e) => {
        e.preventDefault();
        onDone?.();
        window.setTimeout(() => scrollToSection("#credentials"), 80);
      }}
      className="group link-underline inline-flex items-center gap-1.5 text-[13px] font-semibold text-foreground"
    >
      Certificate in Credentials
      <ArrowUpRight
        className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    </a>
  );
}

/** Editorial case-study overlay with the full narrative. */
function CaseStudyDialog({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  const items = project ? narrativeItems(project) : [];
  return (
    <Dialog open={project !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[85svh] overflow-y-auto border-ink/10 bg-background sm:max-w-3xl">
        {project && (
          <div className="px-0.5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="eyebrow">{project.kind}</span>
              <span className="rounded-full border border-ink/15 px-3 py-1 text-[11px] font-semibold text-ink-muted">
                {project.category}
              </span>
            </div>

            <DialogTitle className="mt-5 text-3xl font-bold tracking-tight text-foreground">
              {project.title}
            </DialogTitle>
            <DialogDescription className="mt-3 text-[14.5px] leading-relaxed text-ink-soft">
              {project.excerpt}
            </DialogDescription>

            <div className="mt-8 border-t border-ink/10">
              {items.map((item) => (
                <div
                  key={item.label}
                  className="grid gap-2 border-b border-ink/10 py-6 sm:grid-cols-12 sm:gap-6"
                >
                  <p className="eyebrow sm:col-span-4">{item.label}</p>
                  <div className="space-y-3 sm:col-span-8">
                    {item.paras.map((paragraph, i) => (
                      <p
                        key={i}
                        className="text-[14px] leading-relaxed text-ink-soft"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {project.tools && project.tools.length > 0 ? (
              <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
                {project.tools.map((tool) => (
                  <li
                    key={tool}
                    className="text-[12.5px] font-medium text-ink-muted"
                  >
                    {tool}
                  </li>
                ))}
              </ul>
            ) : null}

            {project.credentialId ? (
              <div className="mt-7">
                <CredentialLink onDone={onClose} />
              </div>
            ) : null}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

/**
 * The featured case study — an editorial row: the record on the left, and the
 * analytical composition it belongs to on the right.
 */
function FeaturedCaseStudy({
  project,
  onOpen,
}: {
  project: Project;
  onOpen: () => void;
}) {
  return (
    <Reveal clip>
      <article className="grid gap-10 border-y border-ink/10 py-12 md:grid-cols-12 md:gap-12 md:py-14">
        <div className="md:col-span-7">
          <div className="flex items-center justify-between gap-4">
            <span className="eyebrow">{project.category}</span>
            <button
              type="button"
              data-cursor
              onClick={onOpen}
              className="group inline-flex shrink-0 items-center gap-1.5 text-[12.5px] font-semibold text-foreground"
            >
              Read case study
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </button>
          </div>
          <h3 className="mt-5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {project.title}
          </h3>
          <p className="mt-3 max-w-2xl text-[14.5px] leading-relaxed text-ink-soft">
            {project.excerpt}
          </p>
          {project.tools && project.tools.length > 0 ? (
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
              {project.tools.map((tool) => (
                <li
                  key={tool}
                  className="text-[12.5px] font-medium text-ink-muted"
                >
                  {tool}
                </li>
              ))}
            </ul>
          ) : null}
          {project.credentialId ? (
            <div className="mt-7">
              <CredentialLink />
            </div>
          ) : null}
        </div>

        {/* Analytical composition for the featured record */}
        <div className="md:col-span-5">
          <div className="relative aspect-[4/3] border border-ink/10 bg-card/40">
            <TileVisual kind={visualFor(project)} inset="5%" />
            <span
              className="absolute top-3 left-3 h-3 w-3 border-t border-l border-ink/15"
              aria-hidden="true"
            />
            <span
              className="absolute right-3 bottom-3 h-3 w-3 border-r border-b border-ink/15"
              aria-hidden="true"
            />
          </div>
        </div>
      </article>
    </Reveal>
  );
}

/** A case-study card: record at the top, composition in the middle, CTA at the base. */
function CaseStudyCard({
  project,
  index,
  animated,
  onOpen,
}: {
  project: Project;
  index: number;
  /**
   * Let the tile run its own scroll reveal. False inside the pinned
   * horizontal gallery, where the card timeline drives the layers instead.
   */
  animated: boolean;
  onOpen: () => void;
}) {
  return (
    <article
      data-case-card
      data-cursor-project
      className="group relative flex h-full w-[min(82vw,720px)] shrink-0 flex-col overflow-hidden border-l border-ink/10 px-8 pt-9 pb-9 sm:px-11"
    >
      {/* Oversized serif index — chapter marker behind the record */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-3 right-4 font-display text-[clamp(4.5rem,8vw,8rem)] italic leading-none text-ink/[0.05] select-none sm:right-8"
      >
        {String(index + 1).padStart(2, "0")}
      </span>

      <div data-card-part="head" className="relative">
        <span className="eyebrow">{project.category}</span>
        <h3 className="mt-5 max-w-xl text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {project.title}
        </h3>
        <p className="mt-4 max-w-lg text-[14.5px] leading-relaxed text-ink-soft">
          {project.excerpt}
        </p>
      </div>

      {/* The composition occupies the middle of the tile — never dead space.
          The plate is sized from the available height so the artwork always
          lands at its native 4:3 and never letterboxes. */}
      <div className="my-6 flex min-h-0 flex-1 items-center justify-center">
        <div
          data-card-visual
          className="relative aspect-[4/3] h-full max-h-full w-auto max-w-full border border-ink/10 bg-card/40"
        >
          <TileVisual
            kind={visualFor(project)}
            animate={animated}
            inset="4%"
            interactive={animated}
          />
        </div>
      </div>

      <div
        data-card-part="foot"
        className="relative flex items-end justify-between gap-4 border-t border-ink/10 pt-5"
      >
        {project.tools && project.tools.length > 0 ? (
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {project.tools.map((tool) => (
              <li key={tool} className="text-[12px] font-medium text-ink-muted">
                {tool}
              </li>
            ))}
          </ul>
        ) : (
          <span />
        )}
        <button
          type="button"
          data-cursor
          onClick={onOpen}
          className="group/cta inline-flex shrink-0 items-center gap-2 text-[13px] font-semibold text-foreground"
        >
          Read case study
          <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover/cta:-translate-y-0.5 group-hover/cta:translate-x-0.5" />
        </button>
      </div>
    </article>
  );
}

/** Builds the reversible internal motion for one horizontal card. */
function buildCardTimeline(card: HTMLElement) {
  const visual = card.querySelector<HTMLElement>("[data-card-visual]");
  const tl = gsap.timeline();
  const head = card.querySelector("[data-card-part='head']");
  const title = card.querySelector("h3");
  const excerpt = card.querySelector("p");
  const foot = card.querySelector("[data-card-part='foot']");

  if (head) {
    tl.fromTo(head, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }, 0);
  }
  if (title) {
    tl.fromTo(title, { y: 24 }, { y: 0, duration: 0.8, ease: "power3.out" }, 0.06);
  }
  if (excerpt) {
    tl.fromTo(excerpt, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" }, 0.16);
  }
  if (foot) {
    tl.fromTo(foot, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }, 0.34);
  }
  if (visual) {
    tl.add(buildTileReveal(visual), 0.12);
  }
  return tl;
}

export function SelectedWork() {
  const featured = projects.find((p) => p.featured) ?? projects[0];
  const rest = projects.filter((p) => p.id !== featured?.id);
  const [selected, setSelected] = useState<Project | null>(null);

  const prefersReduced = usePrefersReducedMotion();
  const fineDesktop = useMediaQuery("(min-width: 1024px) and (pointer: fine)");
  // The pinned horizontal gallery only exists where it can actually be
  // driven: fine pointers at desktop width, without reduced motion.
  const pinned = fineDesktop && !prefersReduced;

  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const indicatorRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    if (!pinned) return;
    const pin = pinRef.current;
    const track = trackRef.current;
    if (!pin || !track) return;

    let cancelled = false;
    const cleanups: Array<() => void> = [];

    const setup = () => {
      if (cancelled) return;
      // Distance is measured from the real track, so the pin lasts exactly as
      // long as there is horizontal content — and releases the moment the
      // final card arrives. Vertical scroll drives it forward and backward.
      const distance = () => Math.max(0, track.scrollWidth - pin.clientWidth);

      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: pin,
          start: "top top",
          end: () => "+=" + distance(),
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate(self) {
            const progress = self.progress;
            const total = rest.length;
            const current = Math.min(Math.floor(progress * total) + 1, total);
            if (counterRef.current) {
              counterRef.current.textContent = String(current).padStart(2, "0");
            }
            if (indicatorRef.current) {
              indicatorRef.current.style.transform = `scaleX(${progress})`;
            }
            if (hintRef.current) {
              hintRef.current.style.opacity = String(
                Math.max(0, Math.min(1, 1 - progress * 7)),
              );
            }
          },
        },
      });
      cleanups.push(() => {
        tween.scrollTrigger?.kill();
        tween.kill();
      });

      // Inside the horizontal container the cards are animated with
      // containerAnimation, so each card's internal progress follows the
      // pointer-visible position of that card — and reverses identically.
      const cards = Array.from(
        track.querySelectorAll<HTMLElement>("[data-case-card]"),
      );
      for (const card of cards) {
        const tl = buildCardTimeline(card);
        const trigger = ScrollTrigger.create({
          trigger: card,
          containerAnimation: tween,
          start: "left 95%",
          end: "left 45%",
          scrub: 0.5,
          animation: tl,
          invalidateOnRefresh: true,
        });
        cleanups.push(() => {
          trigger.kill();
          tl.kill();
        });
      }
    };

    setup();

    // Recalculate once fonts and layout have settled (and again after images).
    const refresh = window.setTimeout(() => ScrollTrigger.refresh(), 400);
    const fonts = typeof document !== "undefined" ? document.fonts : null;
    fonts?.ready
      .then(() => {
        if (!cancelled) ScrollTrigger.refresh();
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      window.clearTimeout(refresh);
      for (const cleanup of cleanups) cleanup();
    };
  }, [pinned, rest.length]);

  return (
    <Section
      id="work"
      index="06"
      eyebrow="Case studies"
      title={
        <>
          Selected{" "}
          <span className="font-display font-normal italic text-cool">
            work.
          </span>
        </>
      }
      intro="Case studies drawn from verified simulations and credentialed learning paths — each labelled exactly as it was completed, and each backed by a real certificate."
      wide
    >
      {featured ? (
        <FeaturedCaseStudy
          project={featured}
          onOpen={() => setSelected(featured)}
        />
      ) : null}

      <div className="mt-4">
        {pinned ? (
          <div
            ref={pinRef}
            className="relative flex h-[100svh] items-center overflow-hidden"
          >
            {/* Project counter indicator */}
            <div className="absolute top-8 right-8 z-10 flex items-center gap-3">
              <span
                ref={counterRef}
                className="font-display text-3xl italic leading-none text-foreground/80"
              >
                01
              </span>
              <span className="text-[11px] font-medium text-ink-muted">
                /{String(rest.length).padStart(2, "0")}
              </span>
            </div>
            {/* Cue that vertical scroll drives the horizontal record */}
            <p
              ref={hintRef}
              className="absolute bottom-7 left-8 z-10 flex items-center gap-3 text-[10.5px] font-semibold uppercase tracking-[0.26em] text-ink-muted"
            >
              <ArrowRight className="h-3.5 w-3.5 rotate-90 text-bronze" aria-hidden="true" />
              Scroll to move through the record
            </p>
            <div
              ref={indicatorRef}
              className="absolute bottom-0 left-0 h-px w-full origin-left bg-primary/25"
              aria-hidden="true"
            />
            <div
              ref={trackRef}
              className="flex h-[74vh] w-max items-stretch will-change-transform"
            >
              {rest.map((project, i) => (
                <CaseStudyCard
                  key={project.id}
                  project={project}
                  index={i}
                  animated={false}
                  onOpen={() => setSelected(project)}
                />
              ))}

              {/* tail panel */}
              <div className="flex w-[min(64vw,560px)] shrink-0 flex-col justify-center border-l border-ink/10 pl-8 sm:pl-12">
                <p className="font-display text-5xl italic leading-tight text-foreground">
                  That&apos;s the record.
                </p>
                <button
                  type="button"
                  data-cursor
                  onClick={() => scrollToTop()}
                  className="group mt-8 inline-flex items-center gap-2 text-[13px] font-semibold text-foreground"
                >
                  Back to the beginning
                  <ArrowUp className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Stacked record — every screen where a pinned horizontal run
             would be awkward: touch devices, narrow widths, reduced motion. */
          <ul className="border-t border-ink/10">
            {rest.map((project, i) => (
              <Reveal key={project.id} delay={i * 0.04} clip>
                <li className="border-b border-ink/10 py-8">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span className="eyebrow">{project.category}</span>
                    </div>
                    <button
                      type="button"
                      data-cursor
                      onClick={() => setSelected(project)}
                      className="group inline-flex shrink-0 items-center gap-1.5 text-[12.5px] font-semibold text-foreground"
                    >
                      Read case study
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </button>
                  </div>
                  <h3 className="mt-4 text-xl font-bold tracking-tight text-foreground">
                    {project.title}
                  </h3>
                  <p className="mt-3 max-w-xl text-[13.5px] leading-relaxed text-ink-muted">
                    {project.excerpt}
                  </p>
                  <div className="relative mt-6 aspect-[4/3] w-full max-w-[460px] border border-ink/10 bg-card/40">
                    <TileVisual
                      kind={visualFor(project)}
                      inset="4%"
                      interactive={false}
                    />
                  </div>
                </li>
              </Reveal>
            ))}
          </ul>
        )}
      </div>

      <CaseStudyDialog project={selected} onClose={() => setSelected(null)} />
    </Section>
  );
}
