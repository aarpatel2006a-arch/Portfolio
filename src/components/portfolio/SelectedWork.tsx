import { ArrowUpRight, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { projects, type Project } from "@/data/projects";
import { credentials, type Credential } from "@/data/credentials";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { SCRUB_FINE, SCRUB_FLOW } from "@/lib/motion";
import { fileExists } from "@/lib/file-status";
import { scrollToSection, scrollToTop } from "@/lib/scroll";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useSmoothScrollLock } from "@/hooks/use-smooth-scroll-lock";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

/** The credential that backs a case study — the evidence for the record. */
function evidenceFor(project: Project): Credential | undefined {
  return credentials.find((credential) => credential.id === project.credentialId);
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

/**
 * The evidence plate: the case study's own certificate, shown as a document
 * lying on the tile, captioned with what it is and who issued it. If the file
 * isn't reachable the plate falls back to the record's own metadata rather
 * than to decoration.
 *
 * `reveal="card"` leaves the animation to the surrounding horizontal card;
 * `reveal="self"` builds a scrubbed reveal from the plate's own position.
 */
function EvidencePlate({
  project,
  reveal = "self",
}: {
  project: Project;
  reveal?: "self" | "card";
}) {
  const credential = evidenceFor(project);
  const src = credential?.certificateImage ?? credential?.badgeImage;
  const [available, setAvailable] = useState<boolean | null>(src ? null : false);
  const plateRef = useRef<HTMLDivElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!src) return;
    let cancelled = false;
    fileExists(src).then((exists) => {
      if (!cancelled) setAvailable(exists);
    });
    return () => {
      cancelled = true;
    };
  }, [src]);

  useLayoutEffect(() => {
    if (reveal !== "self" || prefersReduced) return;
    const plate = plateRef.current;
    if (!plate) return;

    const image = plate.querySelector("[data-plate-image]");
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: plate,
        start: "top 94%",
        end: "top 62%",
        scrub: 0.5,
        invalidateOnRefresh: true,
      },
    });
    tl.fromTo(
      plate,
      { opacity: 0, scale: 0.97, clipPath: "inset(10% 0% 0% 0%)" },
      {
        opacity: 1,
        scale: 1,
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 1,
        ease: "power3.out",
      },
      0,
    );
    if (image) {
      // The document settles inside the plate — a whisper of depth, no more
      tl.fromTo(image, { scale: 1.05 }, { scale: 1, duration: 1.2, ease: "power3.out" }, 0);
    }

    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, [prefersReduced, reveal, src]);

  return (
    <div
      ref={plateRef}
      data-plate
      className="relative flex aspect-[4/3] w-full flex-col overflow-hidden border border-ink/10 bg-card/40"
    >
      {available ? (
        <div
          className="work-parallax flex min-h-0 flex-1 items-center justify-center p-3 sm:p-4"
          data-plate-image
        >
          <img
            src={src}
            alt={`${credential?.title ?? project.title} certificate`}
            loading="lazy"
            onError={() => setAvailable(false)}
            className="max-h-full max-w-full object-contain shadow-[0_14px_28px_-14px_rgba(36,54,77,0.4)]"
          />
        </div>
      ) : (
        /* No scan reachable — the record describes itself instead */
        <div className="flex min-h-0 flex-1 flex-col justify-between p-4">
          <span className="eyebrow">{project.kind}</span>
          <div>
            <p className="text-[14px] font-semibold leading-snug text-foreground">
              {credential?.provider ?? project.category}
            </p>
            <p className="mt-1 text-[12px] leading-relaxed text-ink-muted">
              {credential?.title ?? project.title}
            </p>
          </div>
        </div>
      )}

      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-ink/10 bg-card/70 px-3 py-2">
        <span className="eyebrow">Certificate</span>
        <span className="truncate text-[11px] font-medium text-ink-muted">
          {credential?.provider ?? project.category}
        </span>
      </div>
    </div>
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
      <DialogContent
        // Close control sits in the sticky header, so it can't be scrolled out
        // of reach while reading a long narrative.
        showCloseButton={false}
        className="modal-scroll block max-h-[min(86dvh,760px)] border-ink/10 bg-background sm:max-w-3xl"
      >
        {project && (
          <div>
            <div className="sticky top-0 z-10 -mx-6 -mt-6 border-b border-ink/10 bg-background px-6 pt-6 pb-4">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="eyebrow">{project.kind}</span>
                    <span className="rounded-full border border-ink/15 px-3 py-1 text-[11px] font-semibold text-ink-muted">
                      {project.category}
                    </span>
                  </div>
                  <DialogTitle className="mt-4 text-3xl font-bold tracking-tight text-foreground">
                    {project.title}
                  </DialogTitle>
                </div>
                <DialogClose
                  data-cursor
                  className="shrink-0 rounded-full border border-ink/15 p-2 text-ink-muted transition-colors hover:border-ink/35 hover:text-foreground"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  <span className="sr-only">Close</span>
                </DialogClose>
              </div>
            </div>

            <DialogDescription className="mt-5 text-[14.5px] leading-relaxed text-ink-soft">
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
 * A case-study entry in the horizontal run: the record at the top, its
 * certificate in the middle, tags + CTA at the base. The index is derived
 * from the dataset position — never duplicated by hand.
 */
function CaseStudyCard({
  project,
  index,
  onOpen,
}: {
  project: Project;
  index: number;
  onOpen: (trigger: HTMLElement) => void;
}) {
  const number = String(index + 1).padStart(2, "0");
  return (
    <article
      data-work
      data-work-id={project.id}
      data-work-index={number}
      data-cursor-project
      className="group relative flex h-full w-[min(82vw,720px)] shrink-0 flex-col overflow-hidden border-l border-ink/10 px-8 pt-9 pb-9 sm:px-11"
    >
      {/* Oversized serif index — chapter marker behind the record. It
          carries data-work-ghost so the scrubbed run can warm the active
          card's numeral and recede the others (Scene 09/16). */}
      <span
        aria-hidden="true"
        data-work-ghost
        data-active="false"
        className="work-ghost pointer-events-none absolute -top-3 right-4 font-display text-[clamp(4.5rem,8vw,8rem)] italic leading-none select-none sm:right-8"
      >
        {number}
      </span>

      <div data-work-head className="relative">
        <div className="flex items-center gap-4">
          <span
            aria-hidden="true"
            className="font-display text-[2.25rem] italic leading-none text-bronze/30"
          >
            {number}
          </span>
          <span className="eyebrow">{project.category}</span>
        </div>
        <h3 className="mt-5 max-w-xl text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {project.title}
        </h3>
        <p className="mt-4 max-w-lg text-[14.5px] leading-relaxed text-ink-soft">
          {project.excerpt}
        </p>
      </div>

      {/* The certificate fills the middle of the tile — never dead space */}
      <div className="my-6 flex min-h-0 flex-1 items-center justify-center">
        <div className="aspect-[4/3] h-full max-h-full w-auto max-w-full">
          <EvidencePlate project={project} reveal="card" />
        </div>
      </div>

      <div
        data-work-foot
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
          onClick={(event) => onOpen(event.currentTarget)}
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
  const tl = gsap.timeline();
  const head = card.querySelector("[data-work-head]");
  const title = card.querySelector("h3");
  const excerpt = card.querySelector("p");
  const plate = card.querySelector("[data-plate]");
  const image = card.querySelector("[data-plate-image]");
  const foot = card.querySelector("[data-work-foot]");

  if (head) {
    tl.fromTo(head, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }, 0);
  }
  if (title) {
    tl.fromTo(title, { y: 24 }, { y: 0, duration: 0.8, ease: "power3.out" }, 0.06);
  }
  if (excerpt) {
    tl.fromTo(excerpt, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" }, 0.16);
  }
  if (plate) {
    tl.fromTo(
      plate,
      { opacity: 0, scale: 0.97, clipPath: "inset(10% 0% 0% 0%)" },
      {
        opacity: 1,
        scale: 1,
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 0.9,
        ease: "power3.out",
      },
      0.12,
    );
  }
  if (image) {
    tl.fromTo(image, { scale: 1.05 }, { scale: 1, duration: 1.1, ease: "power3.out" }, 0.12);
  }
  if (foot) {
    tl.fromTo(foot, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }, 0.32);
  }
  return tl;
}

/**
 * Work archive — a compact index of every entry in the run above: number,
 * category, title and a jump that reopens the full case study. Lets a reader
 * see the whole record at a glance without re-traversing the large tiles.
 *
 * Phase 2: while the pinned run is on screen, the entry matching the active
 * card carries `data-active` (set in the scrubbed onUpdate — never React
 * state), so the archive mirrors the sequence and reverses with it.
 */
function WorkArchive({
  ordered,
  onOpen,
}: {
  ordered: Project[];
  onOpen: (project: Project, trigger: HTMLElement) => void;
}) {
  return (
    <nav data-work-archive aria-label="Work archive" className="mt-16 md:mt-20">
      <Reveal>
        <p className="eyebrow mb-6 flex items-center gap-3">
          <span className="inline-block h-px w-8 bg-ink/25" aria-hidden="true" />
          Index
        </p>
      </Reveal>
      <ul className="archive-list border-t border-ink/10">
        {ordered.map((project, i) => (
          <li key={project.id} className="archive-item border-b border-ink/10" data-active="false">
            <button
              type="button"
              data-cursor
              onClick={(event) => onOpen(project, event.currentTarget)}
              className="group grid w-full grid-cols-[auto_1fr_auto] items-baseline gap-x-5 py-4 text-left transition-colors duration-300 hover:bg-[rgba(36,54,77,0.03)] sm:gap-x-8"
            >
              <span
                aria-hidden="true"
                className="archive-index font-display text-[15px] italic leading-none text-bronze/60"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0">
                <span className="archive-title block truncate text-[14.5px] font-semibold tracking-tight text-foreground">
                  {project.title}
                </span>
                <span className="mt-0.5 block text-[12px] text-ink-muted">
                  {project.kind} · {project.category}
                </span>
              </span>
              <ArrowUpRight
                className="archive-arrow h-3.5 w-3.5 shrink-0 self-center text-ink/30 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
                aria-hidden="true"
              />
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SelectedWork() {
  // Every project rides the horizontal run — the featured case study opens
  // the sequence, the rest follow in order. One continuous archive, no
  // separate featured block, no duplicated entries.
  const ordered = [
    ...(projects.find((p) => p.featured)
      ? [projects.find((p) => p.featured)!]
      : []),
    ...projects.filter((p) => !p.featured),
  ];
  const [selected, setSelected] = useState<Project | null>(null);

  // The control that opened the case study, so focus returns to it on close.
  const triggerRef = useRef<HTMLElement | null>(null);

  // While a case study is open the page's smooth-scroll engine is paused:
  // Lenis otherwise consumes the wheel before the dialog can scroll.
  useSmoothScrollLock(selected !== null);

  const openCaseStudy = (project: Project, trigger: HTMLElement) => {
    triggerRef.current = trigger;
    setSelected(project);
  };

  const closeCaseStudy = () => {
    setSelected(null);
    // preventScroll keeps the page exactly where the reader left it.
    window.requestAnimationFrame(() =>
      triggerRef.current?.focus({ preventScroll: true }),
    );
  };

  const prefersReduced = usePrefersReducedMotion();
  const fineDesktop = useMediaQuery("(min-width: 1024px) and (pointer: fine)");
  // The pinned horizontal gallery only exists where it can actually be
  // driven: fine pointers at desktop width, without reduced motion.
  const pinned = fineDesktop && !prefersReduced;

  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const indicatorRef = useRef<HTMLDivElement>(null);
  const dotsRef = useRef<HTMLDivElement>(null);
  const archiveRef = useRef<HTMLElement>(null);
  const counterWrapRef = useRef<HTMLDivElement>(null);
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
          scrub: SCRUB_FLOW,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate(self) {
            const progress = self.progress;
            const total = ordered.length;
            const current = Math.min(Math.floor(progress * total) + 1, total);
            // SCENE 08 — the counter is a ROLLING NUMBER: when the active
            // index changes, both digit columns shift on a masked rail, so
            // 01 visibly becomes 02 (and reverses) instead of swapping text.
            if (counterRef.current) {
              const previous = Number(counterRef.current.dataset.current ?? "1");
              if (previous !== current) {
                counterRef.current.dataset.current = String(current);
                const tens = counterRef.current.querySelector<HTMLElement>("[data-digit-tens]");
                const ones = counterRef.current.querySelector<HTMLElement>("[data-digit-ones]");
                if (tens && ones) {
                  gsap.to(tens, {
                    yPercent: -10 * Math.floor((current - 1) / 10),
                    duration: 0.45,
                    ease: "power3.inOut",
                    overwrite: "auto",
                  });
                  gsap.to(ones, {
                    yPercent: -10 * ((current - 1) % 10),
                    duration: 0.45,
                    ease: "power3.inOut",
                    overwrite: "auto",
                  });
                }
              }
            }
            if (indicatorRef.current) {
              indicatorRef.current.style.transform = `scaleX(${progress})`;
            }
            if (dotsRef.current) {
              // Dataset-derived progress dots — the active mark follows the
              // real item boundary, reversing exactly with scroll.
              const children = dotsRef.current.children;
              for (let d = 0; d < children.length; d++) {
                children[d].setAttribute(
                  "data-active",
                  d === current - 1 ? "true" : "false",
                );
              }
            }
            if (archiveRef.current) {
              // Mirror the active entry into the archive (24). The archive
              // sits below the pinned viewport, so this only matters while
              // the pin is actually engaged.
              const items = archiveRef.current.querySelectorAll<HTMLElement>(".archive-item");
              items.forEach((item, d) => {
                item.setAttribute(
                  "data-active",
                  d === current - 1 ? "true" : "false",
                );
              });
            }
            if (hintRef.current) {
              hintRef.current.style.opacity = String(
                Math.max(0, Math.min(1, 1 - progress * 7)),
              );
            }
            // SCENE 09/21 — the oversized ghost numeral on the ACTIVE card
            // warms and settles while earlier cards' numerals recede. Pure
            // attribute work inside the scrubbed update — reverses exactly.
            const ghosts = track.querySelectorAll<HTMLElement>("[data-work-ghost]");
            ghosts.forEach((ghost, d) => {
              ghost.setAttribute(
                "data-active",
                d === current - 1 ? "true" : "false",
              );
            });
            // final resolve: as the run completes, the counter and hint
            // settle so the archive takes over as the concluding note.
            if (counterWrapRef.current) {
              counterWrapRef.current.style.opacity = String(
                Math.max(0, Math.min(1, 1.6 - progress * 2.6)),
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
        track.querySelectorAll<HTMLElement>("[data-work]"),
      );
      for (const card of cards) {
        const tl = buildCardTimeline(card);
        const trigger = ScrollTrigger.create({
          trigger: card,
          containerAnimation: tween,
          start: "left 95%",
          end: "left 45%",
          scrub: SCRUB_FINE,
          animation: tl,
          invalidateOnRefresh: true,
        });
        cleanups.push(() => {
          trigger.kill();
          tl.kill();
        });

        // Layered depth inside the evidence plate (17): the document drifts
        // a few px within its frame as the card crosses the viewport —
        // bounded, scrubbed, fully reversible.
        const parallax = card.querySelector("[data-plate-image]");
        if (parallax) {
          const depth = gsap.fromTo(
            parallax,
            { xPercent: 2.5 },
            {
              xPercent: -2.5,
              ease: "none",
              scrollTrigger: {
                trigger: card,
                containerAnimation: tween,
                start: "left right",
                end: "right left",
                scrub: SCRUB_FINE,
                invalidateOnRefresh: true,
              },
            },
          );
          cleanups.push(() => {
            depth.scrollTrigger?.kill();
            depth.kill();
          });
        }
      }
    };

    setup();

    // Recalculate once fonts and layout have settled.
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
  }, [pinned, ordered.length]);

  return (
    <Section
      id="work"
      index="04"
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
      <div>
        {pinned ? (
          <div
            ref={pinRef}
            data-work-viewport
            className="relative flex h-[100svh] items-center overflow-hidden"
          >
            {/* Project counter — a rolling number: each digit is a masked
                rail of 0–9, shifted by the scrubbed onUpdate. Reverses with
                scroll because position is a pure function of progress. */}
            <div
              ref={counterWrapRef}
              className="absolute top-8 right-8 z-10 flex items-baseline gap-3"
            >
              <span
                ref={counterRef}
                data-current="1"
                className="flex overflow-hidden font-display text-3xl italic leading-none text-foreground/80"
                aria-label={`Project 1 of ${ordered.length}`}
              >
                <span className="inline-block overflow-hidden">
                  <span
                    data-digit-tens
                    className="block will-change-transform"
                    style={{ transform: "translateY(0%)" }}
                  >
                    {"0123456789".split("").map((d) => (
                      <span key={`t${d}`} className="block leading-none">{d}</span>
                    ))}
                  </span>
                </span>
                <span className="inline-block overflow-hidden">
                  <span
                    data-digit-ones
                    className="block will-change-transform"
                    style={{ transform: "translateY(0%)" }}
                  >
                    {"0123456789".split("").map((d) => (
                      <span key={`o${d}`} className="block leading-none">{d}</span>
                    ))}
                  </span>
                </span>
              </span>
              <span className="text-[11px] font-medium text-ink-muted">
                /{String(ordered.length).padStart(2, "0")}
              </span>
            </div>
            {/* Cue that vertical scroll drives the horizontal record */}
            <p
              ref={hintRef}
              className="absolute bottom-7 left-8 z-10 flex items-center gap-3 text-[10.5px] font-semibold uppercase tracking-[0.26em] text-ink-muted"
            >
              <ArrowUpRight className="h-3.5 w-3.5 rotate-90 text-bronze" aria-hidden="true" />
              Scroll to move through the record
            </p>
            {/* Progress dots — one per dataset entry, active follows scroll */}
            <div
              ref={dotsRef}
              aria-hidden="true"
              className="absolute bottom-[1.85rem] left-1/2 z-10 flex -translate-x-1/2 items-center gap-2"
            >
              {ordered.map((project) => (
                <span
                  key={project.id}
                  data-active="false"
                  className="work-dot h-1 w-1 rounded-full bg-ink/20 transition-[background-color,width] duration-300"
                />
              ))}
            </div>
            <div
              ref={indicatorRef}
              className="absolute bottom-0 left-0 h-px w-full origin-left bg-primary/25"
              aria-hidden="true"
            />
            <div
              ref={trackRef}
              data-work-track
              className="flex h-[74vh] w-max items-stretch will-change-transform"
            >
              {ordered.map((project, i) => (
                <CaseStudyCard
                  key={project.id}
                  project={project}
                  index={i}
                  onOpen={(trigger) => openCaseStudy(project, trigger)}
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
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Stacked record — every screen where a pinned horizontal run
             would be awkward: touch devices, narrow widths, reduced motion. */
          <ul className="border-t border-ink/10">
            {ordered.map((project, i) => (
              <Reveal key={project.id} delay={i * 0.04} clip>
                <li
                  data-work
                  data-work-id={project.id}
                  data-work-index={String(i + 1).padStart(2, "0")}
                  className="border-b border-ink/10 py-8"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <span
                        aria-hidden="true"
                        className="font-display text-[1.75rem] italic leading-none text-bronze/30"
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="eyebrow">{project.category}</span>
                    </div>
                    <button
                      type="button"
                      data-cursor
                      onClick={(event) =>
                        openCaseStudy(project, event.currentTarget)
                      }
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
                  <div className="mt-6 max-w-[460px]">
                    <EvidencePlate project={project} />
                  </div>
                </li>
              </Reveal>
            ))}
          </ul>
        )}
      </div>

      {/* Compact index of the full record — number, title, kind, jump-in */}
      <div ref={archiveRef as React.RefObject<HTMLDivElement>}>
        <WorkArchive ordered={ordered} onOpen={openCaseStudy} />
      </div>

      <CaseStudyDialog project={selected} onClose={closeCaseStudy} />
    </Section>
  );
}
