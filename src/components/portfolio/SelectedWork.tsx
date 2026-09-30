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
import { SCRUB_FLOW } from "@/lib/motion";
import { fileExists } from "@/lib/file-status";
import {
  getScrollY,
  scrollToSection,
  scrollToTop,
  scrollToY,
  setScrollY,
} from "@/lib/scroll";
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

/* ═══ THE RUN'S ARCHITECTURE ════════════════════════════════════════════════
 * Three regions, each with its own job and its own protected width:
 *
 *   A · WORK VIEWPORT  a grid cell. Everything a card may ever occupy, ever.
 *                      Every measurement below is taken against THIS box —
 *                      never against the window, never against the section.
 *   B · WORK TRACK     the moving strip inside A. Its travel, its focal
 *                      positions and its valid bounds are all measured from A.
 *   C · WORK INDEX     its own grid cell, outside A. A card cannot reach it
 *                      because A ends first — the geometry stops the card, not
 *                      a z-index.
 *
 * Half of the run is spent HOLDING one card at its focal point and half moving
 * between two of them. The shape is fixed, so a resize can never restructure
 * the sequence; every position inside it is a pure function of the measured
 * geometry. Scroll progress is the only input — the single source of truth
 * that makes the whole run reverse exactly.
 */
const HOLD_SHARE = 0.5;
/**
 * Where the ACTIVE card comes to rest: its left edge this far into the WORK
 * VIEWPORT (region A) — never a fraction of the window. Far enough in that
 * the card keeps clear air on the right for its number, category, title,
 * description, evidence plate, metadata and CTA, and so the next item can be
 * seen entering.
 */
const FOCAL_SHARE = 0.34;
/** Air kept between the active card's right edge and the viewport edge. */
const FOCAL_GUTTER = 40;
/** Drag resistance: the track answers 90% of the pointer's travel. */
const DRAG_RESISTANCE = 0.9;
/** A short, restrained throw on release — never a runaway inertia. */
const RELEASE_THROW = 190;
/** Closer than this (px of track travel) and the run is already settled. */
const SETTLE_EPSILON = 2;

const holdFor = (total: number) => HOLD_SHARE / (total + 1);
const moveFor = (total: number) => (1 - HOLD_SHARE) / total;

/** Scroll progress at which card `i` sits dead centre in its hold. */
const focalProgress = (total: number, i: number) =>
  i * (holdFor(total) + moveFor(total)) + holdFor(total) / 2;

/**
 * THE ONLY PLACE "WHERE SHOULD THE RUN REST" IS DECIDED. Scrolling, drag
 * release, the progress marks and the index all resolve through this, so the
 * run can never come to rest between two projects — never mid-title, never
 * mid-CTA, never with a card under the index.
 */
function nearestFocal(total: number, at: number) {
  const p = at < 0 ? 0 : at > 1 ? 1 : at;
  let best = 0;
  let bestDistance = Infinity;
  for (let i = 0; i <= total; i++) {
    // The closing panel is the last stop, and it holds too.
    const candidate =
      i < total ? focalProgress(total, i) : 1 - (holdFor(total) / 2);
    const distance = Math.abs(candidate - p);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = candidate;
    }
  }
  return best;
}

const clamp01 = (value: number) => (value < 0 ? 0 : value > 1 ? 1 : value);

/**
 * `scrubDuration()` is the run's own switch between scroll-scrub easing and a
 * 1:1 response. It exists on the instance at runtime; the published typings
 * predate it.
 */
type ScrubbableTrigger = ScrollTrigger & {
  scrubDuration: (value: number | false) => void;
};
/** Physical easing inside a move: leaves the mark slowly, settles into place. */
const smoothstep = (t: number) => t * t * (3 - 2 * t);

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
            className="max-h-full max-w-full object-contain shadow-[0_14px_28px_-14px_rgba(24,38,59,0.4)]"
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
      data-work-title={project.title}
      data-cursor-project
      className="group relative flex h-full w-[min(44vw,560px)] shrink-0 flex-col overflow-hidden border-l border-ink/10 px-8 pt-9 pb-9 sm:px-11 xl:w-[min(36vw,620px)]"
    >
      {/* Oversized serif index — chapter marker behind the record. It
          carries data-work-ghost so the run can warm the active card's
          numeral and recede the others. */}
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
          <ul className="flex min-w-0 flex-wrap gap-x-5 gap-y-2">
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
          className="group/cta inline-flex shrink-0 items-center gap-2 text-[13px] font-semibold whitespace-nowrap text-foreground"
        >
          Read case study
          <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover/cta:-translate-y-0.5 group-hover/cta:translate-x-0.5" />
        </button>
      </div>
    </article>
  );
}

/**
 * Builds the reversible internal motion for one horizontal card. Progress is
 * set by the run from the card's measured position, so it always agrees with
 * where the card actually is and reverses with it.
 */
function buildCardTimeline(card: HTMLElement) {
  const tl = gsap.timeline({ paused: true });
  const head = card.querySelector("[data-work-head]");
  const title = card.querySelector("h3");
  const excerpt = card.querySelector("p");
  const plate = card.querySelector("[data-plate]");
  const image = card.querySelector("[data-plate-image]");
  const foot = card.querySelector("[data-work-foot]");

  // The whole record arrives as ONE object: a card that is still entering is
  // quieter than the card in focus, so a partially visible neighbour never
  // reads as a broken layout — it reads as the next project arriving.
  tl.fromTo(card, { opacity: 0.35 }, { opacity: 1, duration: 0.55, ease: "power2.out" }, 0);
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
 * While the pinned run is on screen, the entry matching the active card
 * carries `data-active` (set in the scrubbed render — never React state), so
 * the archive mirrors the sequence and reverses with it.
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
              className="group grid w-full grid-cols-[auto_1fr_auto] items-baseline gap-x-5 py-4 text-left transition-colors duration-300 hover:bg-[rgba(24,38,59,0.03)] sm:gap-x-8"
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
  // Region A — the only box a card may ever occupy.
  const viewportRef = useRef<HTMLDivElement>(null);
  // Region B — the moving strip.
  const trackRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const indicatorRef = useRef<HTMLDivElement>(null);
  const dotsRef = useRef<HTMLDivElement>(null);
  const archiveRef = useRef<HTMLElement>(null);
  const counterWrapRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);
  const debugRef = useRef<HTMLSpanElement>(null);
  const debugLineRef = useRef<HTMLSpanElement>(null);
  // The pin's own trigger — the scroll positions the progress marks navigate to.
  const runTriggerRef = useRef<ScrollTrigger | null>(null);
  // ?workDebug=1 — draws the geometry so it can be checked, never on by
  // default and never part of the shipped design.
  const debug =
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).has("workDebug");

  /** Progress marks navigate to a real measured focal point, never a guess. */
  const goToCard = (index: number) => {
    const trigger = runTriggerRef.current;
    if (!trigger) return;
    const total = ordered.length;
    scrollToY(
      trigger.start +
        (trigger.end - trigger.start) * focalProgress(total, index),
      0.8,
    );
  };

  useLayoutEffect(() => {
    if (!pinned) return;
    const pin = pinRef.current;
    const viewportEl = viewportRef.current;
    const track = trackRef.current;
    if (!pin || !viewportEl || !track) return;

    const total = ordered.length;
    if (total === 0) return;

    /* ── MEASURED GEOMETRY ────────────────────────────────────────────────
       Cached, and only ever read in batched passes: on mount, on every
       ScrollTrigger refresh (which covers load, resize and orientation
       change) and once fonts are ready. Nothing in the frame loop below
       touches scrollWidth, offsetWidth or getBoundingClientRect. */
    const cardEls = Array.from(
      track.querySelectorAll<HTMLElement>("[data-work]"),
    );
    const ghostEls = Array.from(
      track.querySelectorAll<HTMLElement>("[data-work-ghost]"),
    );
    const dotEls = dotsRef.current
      ? Array.from(dotsRef.current.querySelectorAll<HTMLElement>(".work-dot"))
      : [];
    const indexEls = Array.from(
      pin.querySelectorAll<HTMLElement>("[data-work-index-item]"),
    );
    const archiveEls = archiveRef.current
      ? Array.from(archiveRef.current.querySelectorAll<HTMLElement>(".archive-item"))
      : [];

    /** left · right · width · centre · focal — all in WORK VIEWPORT pixels. */
    const left = new Float64Array(total);
    const right = new Float64Array(total);
    const width = new Float64Array(total);
    const centre = new Float64Array(total);
    const focalLeft = new Float64Array(total);
    const focalCentre = new Float64Array(total);
    const focalX = new Float64Array(total);
    let viewportWidth = 0;
    let trackWidth = 1;
    let travel = 0;
    let maxOffset = 0;
    let focalLine = 0;

    const measure = () => {
      /* Pass 1 — the WORK VIEWPORT's own width and every card's real width.
         Neither depends on the track's leading pad, so this pass is
         padding-independent. */
      viewportWidth = viewportEl.clientWidth;
      let widest = 0;
      for (let i = 0; i < cardEls.length; i++) {
        width[i] = cardEls[i].getBoundingClientRect().width;
        if (width[i] > widest) widest = width[i];
      }
      // The focal line of region A: a share of the work viewport, never of the
      // window, and never so far right that the widest card cannot sit inside
      // it with air to spare.
      const restFor = (w: number) =>
        Math.min(FOCAL_SHARE * viewportWidth, Math.max(0, viewportWidth - w - FOCAL_GUTTER));
      const rest = restFor(widest);

      /* The controlled leading pad, in the exact measured px the first card
         needs to reach its own focal position. It carries no content, so it is
         gutter rather than blank space, and it is what lets project 01 settle
         on the same line as every other project instead of needing the track
         to move in a forbidden positive direction. */
      track.style.paddingLeft = `${rest}px`;

      /* Pass 2 — real rendered positions, relative to region A and corrected
         for the track's live transform, so these are the card positions when
         the run is at offset 0 whatever the reader's current scroll is.
         The transform is SUBTRACTED: the rendered edge is the resting edge
         plus whatever x the track currently carries, so removing x leaves
         the offset-0 geometry the focals are defined against. */
      const box = viewportEl.getBoundingClientRect();
      const currentX = Number(gsap.getProperty(track, "x")) || 0;
      for (let i = 0; i < cardEls.length; i++) {
        const rect = cardEls[i].getBoundingClientRect();
        left[i] = rect.left - box.left - currentX;
        right[i] = rect.right - box.left - currentX;
        width[i] = rect.width;
        centre[i] = left[i] + rect.width / 2;
      }
      trackWidth = Math.max(1, track.scrollWidth);
      // Base travel — measured from the WORK VIEWPORT, never from the window.
      travel = Math.max(0, trackWidth - viewportWidth);

      // Raw focal offsets, then the run's valid bounds: the track may never go
      // positive, and never past the last project's focal — extended by
      // exactly the measured width of the closing panel, which is the point at
      // which the final project is still wholly inside region A.
      const rawFocal = (i: number) => restFor(width[i]) - left[i];
      maxOffset = Math.min(rawFocal(total - 1), -travel);
      let previous = 0;
      for (let i = 0; i < total; i++) {
        const x = gsap.utils.clamp(rawFocal(i), maxOffset, 0);
        focalX[i] = Math.min(previous, x);
        previous = focalX[i];
        focalLeft[i] = left[i] + focalX[i];
        focalCentre[i] = focalLeft[i] + width[i] / 2;
      }
      // The reference focal line drawn in debug: the one x every project
      // shares when it is in focus, measured in region A's coordinates.
      focalLine = focalLeft[0];
      if (debugLineRef.current) {
        debugLineRef.current.style.left = `${focalLine}px`;
      }
    };

    /* ── PROGRESS → TRACK OFFSET ─────────────────────────────────────────
       One measured focal offset per project (from its own real left, width
       and centre inside region A), held for half the run and moved between
       for the other half, clamped to the run's valid bounds. The ACTIVE card
       is therefore always wholly inside the work viewport at its stop — title,
       description, evidence plate, metadata and CTA included — and can never
       reach the index column, which lives outside region A entirely. */
    const focalAt = (i: number) =>
      focalX[Math.max(0, Math.min(total - 1, i))];

    const xAt = (p: number) => {
      if (p <= 0) return 0;
      if (p >= 1) return maxOffset;
      const step = p / (holdFor(total) + moveFor(total));
      const i = Math.min(Math.floor(step), total - 1);
      const local = (step - i) * (holdFor(total) + moveFor(total));
      if (local <= holdFor(total)) return focalAt(i);
      const t = clamp01((local - holdFor(total)) / moveFor(total));
      const from = focalAt(i);
      // The last move lands on the run's maximum valid offset — the closing
      // panel, reached without ever passing the final project's focal.
      const to = i + 1 < total ? focalAt(i + 1) : maxOffset;
      return from + (to - from) * smoothstep(t);
    };

    /**
     * ACTIVE PROJECT — one source of truth. The project whose rendered centre
     * is nearest the work viewport's focal line is the active one, and that
     * single index drives the number column, the vertical index, the progress
     * marks, the ghost numeral, the archive and the card emphasis.
     */
    const activeFromX = (x: number) => {
      let best = 0;
      let bestDistance = Infinity;
      for (let i = 0; i < total; i++) {
        const distance = Math.abs(left[i] + x + width[i] / 2 - focalCentre[i]);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = i;
        }
      }
      return best;
    };

    const cardTls = cardEls.map((card) => buildCardTimeline(card));
    const depthSetters = cardEls.map((card) => {
      const layer = card.querySelector<HTMLElement>("[data-plate-image]");
      return layer ? gsap.quickSetter(layer, "xPercent") : null;
    });
    const lastReveal = new Float32Array(total).fill(-1);
    const lastActive = { value: -1 };

    /* ── ONE RENDER, ONE SOURCE ──────────────────────────────────────────
       Everything on screen — the track, every card's internal state, the
       layered evidence parallax, the counter, the progress marks, the
       archive, the ghost numerals, the cue — is a pure function of this one
       progress value. */
    const render = (p: number) => {
      const x = xAt(p);
      gsap.set(track, { x });

      for (let i = 0; i < total; i++) {
        const cardLeft = left[i] + x;
        const cardWidth = width[i] || 0;
        // A card assembles as it arrives and is COMPLETE by the time it
        // reaches its focal position, where it is also wholly inside region A.
        const reveal = clamp01(
          (viewportWidth - cardLeft) / Math.max(1, viewportWidth - focalLeft[i]),
        );
        if (Math.abs(reveal - lastReveal[i]) > 0.002) {
          lastReveal[i] = reveal;
          cardTls[i]?.progress(reveal);
        }
        // Layered depth: the document drifts a few px inside its frame as the
        // card crosses the viewport. Bounded, and reversed by the same value.
        const depth = depthSetters[i];
        if (depth) {
          depth(
            2.5 -
              5 * clamp01((viewportWidth - cardLeft) / ((viewportWidth || 1) + cardWidth)),
          );
        }
      }

      const active = activeFromX(x);

      // The counter is a ROLLING NUMBER: when the active index changes both
      // digit columns shift on a masked rail, so 01 visibly becomes 02.
      if (counterRef.current && active !== lastActive.value) {
        lastActive.value = active;
        const current = active + 1;
        counterRef.current.dataset.current = String(current);
        counterRef.current.setAttribute(
          "aria-label",
          `Project ${current} of ${total}: ${
            cardEls[active]?.dataset.workTitle ?? ""
          }`,
        );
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

      if (indicatorRef.current) {
        indicatorRef.current.style.transform = `scaleX(${p})`;
      }

      // One mark per dataset entry; exactly one carries the active state, and
      // it is the project that is actually in focus.
      for (let d = 0; d < dotEls.length; d++) {
        dotEls[d].dataset.active = d === active ? "true" : "false";
        dotEls[d].parentElement?.setAttribute(
          "aria-current",
          d === active ? "true" : "false",
        );
      }

      // The index column reads the same index — never its own arithmetic.
      for (let n = 0; n < indexEls.length; n++) {
        indexEls[n].dataset.active = n === active ? "true" : "false";
        indexEls[n].setAttribute("aria-current", n === active ? "true" : "false");
      }

      if (debug && debugRef.current) {
        debugRef.current.textContent = [
          `A viewport ${Math.round(viewportWidth)} · B track ${Math.round(trackWidth)} · travel ${Math.round(travel)}`,
          `focal line x ${Math.round(focalLine)} · offset ${Math.round(x)} (0 … ${Math.round(maxOffset)})`,
          `focal offsets ${Array.from(focalX).map((v) => Math.round(v)).join(" ")}`,
          `active 0${active + 1} · left ${Math.round(left[active] + x)} right ${Math.round(right[active] + x)} centre ${Math.round(centre[active] + x)}`,
        ].join("\n");
      }

      // The archive mirrors the run, so the reader always knows where the
      // sequence is even when the tiles have moved on.
      for (let a = 0; a < archiveEls.length; a++) {
        archiveEls[a].dataset.active = a === active ? "true" : "false";
      }

      // The active card's oversized numeral warms; the rest recede.
      for (let g = 0; g < ghostEls.length; g++) {
        ghostEls[g].dataset.active = g === active ? "true" : "false";
      }

      if (hintRef.current) {
        hintRef.current.style.opacity = String(clamp01(1 - p * 7));
      }
    };

    measure();

    const proxy = { p: 0 };
    // The two callbacks below close over the drag helpers further down this
    // effect. ScrollTrigger defers its first refresh to the next frame, so
    // they are always defined by the time either one can run.
    const tween = gsap.to(proxy, {
      p: 1,
      ease: "none",
      onUpdate: () => render(proxy.p),
      scrollTrigger: {
        trigger: pin,
        start: "top top",
        end: () => "+=" + Math.max(1, travel),
        pin: true,
        scrub: SCRUB_FLOW,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        // The run always comes to rest on a real card. Fires when the reader
        // stops scrolling — not during a drag, never between two projects, and
        // never at the two ends of the run, where pulling the page back would
        // trap the visitor: at either end the run is already at rest, and normal
        // page scrolling carries on untouched.
        onScrubComplete: () => {
          const self = tween.scrollTrigger;
          if (dragging || settle || !self) return;
          if (self.progress <= holdFor(total) || self.progress >= 1 - holdFor(total)) {
            restoreScrub();
            return;
          }
          settleToFocal();
        },
        onUpdate: () => {
          // A hand back on the wheel or a second drag cancels the settle.
          if (settle && !settleWriting) {
            settle.kill();
            settle = null;
            restoreScrub();
          }
        },
      },
    });
    runTriggerRef.current = tween.scrollTrigger ?? null;
    // Paint the resting state immediately: the run's own first frame is the
    // authored one, whether or not the visitor has scrolled at all.
    render(proxy.p);

    // Re-measure before every refresh recalculates positions — that covers
    // load, resize, orientation change and any layout shift.
    const onRefreshInit = () => {
      measure();
    };
    ScrollTrigger.addEventListener("refreshInit", onRefreshInit);

    /* ── POINTER DRAG ────────────────────────────────────────────────────
       The track itself answers the pointer. The gesture is converted into page
       scroll — the same value the wheel, the keyboard, the index and the
       progress marks use — so nothing on screen has a second, private
       position. The scroll is clamped to the run's valid span, so a drag can
       never push a card under the index or off the end of the track. */
    const trigger = tween.scrollTrigger as ScrubbableTrigger | undefined;
    const clampScroll = (y: number) =>
      trigger
        ? gsap.utils.clamp(trigger.start, trigger.end, y)
        : y;

    let dragging = false;
    let dragPointer = -1;
    let dragStartX = 0;
    let dragStartScroll = 0;
    let lastMoveX = 0;
    let lastMoveT = 0;
    let velocity = 0;
    let settle: gsap.core.Tween | null = null;
    // True only while the settle is writing the scroll itself, so a hand back
    // on the wheel is never mistaken for the settle fighting the reader.
    let settleWriting = false;
    // Whether the run is currently tracking the scroll 1:1 (a drag, or a
    // settle in flight) instead of through its scrub easing.
    let scrubOff = false;
    const setScrub = (on: boolean) => {
      scrubOff = !on;
      trigger?.scrubDuration(on ? SCRUB_FLOW : false);
    };
    const restoreScrub = () => {
      if (scrubOff) setScrub(true);
    };

    /**
     * THE SETTLE. From wherever the run is, find the nearest measured focal
     * position, clamp it to the run's valid bounds and ease there. Used by the
     * drag release and by the end of a scroll, so the two can never disagree.
     */
    const settleToFocal = (throwVelocity = 0) => {
      if (!trigger) return;
      const span = trigger.end - trigger.start;
      if (span <= 0) return;
      const current = getScrollY();
      const projected =
        current - gsap.utils.clamp(-1.6, 1.6, throwVelocity) * RELEASE_THROW;
      const at = clamp01((projected - trigger.start) / span);
      const targetProgress = nearestFocal(total, at);
      const targetY = trigger.start + span * targetProgress;

      settle?.kill();
      settle = null;
      // Already resting on a card: touch nothing, so the run can never talk
      // itself into a loop of re-settling.
      if (Math.abs(targetY - current) < SETTLE_EPSILON) {
        restoreScrub();
        return;
      }
      setScrub(false);
      const travelTo = { y: current };
      settle = gsap.to(travelTo, {
        y: targetY,
        duration: 0.5,
        ease: "power2.out",
        onUpdate: () => {
          settleWriting = true;
          setScrollY(travelTo.y);
          settleWriting = false;
        },
        onComplete: () => {
          settle = null;
          restoreScrub();
        },
      });
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0 || !trigger) return;
      // Real controls inside the run keep their own behaviour. The index
      // column lives outside the viewport, so it is not draggable at all.
      const target = event.target as Element | null;
      if (target?.closest("a,button,[role='button'],input,textarea")) return;
      if (target?.closest("[data-work-index-column]")) return;

      settle?.kill();
      settle = null;
      dragging = true;
      dragPointer = event.pointerId;
      dragStartX = event.clientX;
      dragStartScroll = getScrollY();
      lastMoveX = event.clientX;
      lastMoveT = event.timeStamp;
      velocity = 0;
      try {
        pin.setPointerCapture(event.pointerId);
      } catch {
        /* capture unsupported — the window listeners still track the drag */
      }
      pin.setAttribute("data-dragging", "true");
      // While the pointer is held the run tracks it 1:1; the scroll-scrub
      // easing is restored the moment it is released.
      setScrub(false);
      event.preventDefault();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!dragging || event.pointerId !== dragPointer) return;
      const dx = event.clientX - dragStartX;
      setScrollY(clampScroll(dragStartScroll - dx * DRAG_RESISTANCE));
      const dt = Math.max(1, event.timeStamp - lastMoveT);
      const instant = (event.clientX - lastMoveX) / dt;
      velocity = velocity * 0.55 + instant * 0.45;
      lastMoveX = event.clientX;
      lastMoveT = event.timeStamp;
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!dragging || event.pointerId !== dragPointer || !trigger) return;
      dragging = false;
      dragPointer = -1;
      pin.removeAttribute("data-dragging");
      try {
        pin.releasePointerCapture(event.pointerId);
      } catch {
        /* already released */
      }
      // A short, restrained throw — then the run settles on the nearest
      // measured focal point, so it can never stop mid-title or mid-CTA.
      settleToFocal(velocity);
    };

    pin.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });
    // Recalculate once fonts and layout have settled.
    const settleTimer = window.setTimeout(() => ScrollTrigger.refresh(), 400);
    document.fonts?.ready
      .then(() => ScrollTrigger.refresh())
      .catch(() => {});

    return () => {
      window.clearTimeout(settleTimer);
      settle?.kill();
      // A drag in flight must never leave the run with its scrub disabled.
      restoreScrub();
      pin.removeAttribute("data-dragging");
      pin.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      ScrollTrigger.removeEventListener("refreshInit", onRefreshInit);
      runTriggerRef.current = null;
      tween.scrollTrigger?.kill();
      tween.kill();
      for (const tl of cardTls) tl.kill();
      gsap.set(track, { clearProps: "transform" });
    };
  }, [pinned, ordered.length, debug]);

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
            data-dragging="false"
            className="work-pin relative grid h-[100svh] grid-cols-[minmax(0,1fr)_clamp(116px,15%,208px)] items-stretch overflow-hidden"
          >
            {/* ══ REGION A · WORK VIEWPORT ═══════════════════════════════
                The only box a card may ever occupy. The track is measured
                against THIS box — never against the window, never against the
                whole section — and the index column sits outside it, so a card
                cannot reach the index: the viewport ends first. */}
            <div
              ref={viewportRef}
              data-work-viewport
              className="relative min-w-0 overflow-hidden"
            >
              {/* Cue that vertical scroll drives the horizontal record */}
              <p
                ref={hintRef}
                className="absolute bottom-7 left-8 z-10 flex items-center gap-3 text-[10.5px] font-semibold uppercase tracking-[0.26em] text-ink-muted"
              >
                <ArrowUpRight
                  className="h-3.5 w-3.5 rotate-90 text-bronze"
                  aria-hidden="true"
                />
                Scroll or drag to move through the record
              </p>
              {/* Progress marks — one per dataset entry, each a real jump to
                  that project's measured focal position. The active mark
                  follows the run itself, never a scroll percentage. */}
              <div
                ref={dotsRef}
                role="group"
                aria-label="Project progress"
                className="absolute bottom-[1.75rem] left-1/2 z-10 flex -translate-x-1/2 items-center"
              >
                {ordered.map((project, i) => (
                  <button
                    key={project.id}
                    type="button"
                    data-cursor
                    data-work-dot-button
                    aria-current="false"
                    aria-label={`Go to project ${i + 1} of ${ordered.length}: ${project.title}`}
                    onClick={() => goToCard(i)}
                    className="work-dot-button -my-3 flex h-7 w-4 items-center justify-center"
                  >
                    <span
                      data-active="false"
                      className="work-dot block h-1 w-1 rounded-full bg-ink/20"
                    />
                  </button>
                ))}
              </div>
              <div
                ref={indicatorRef}
                className="absolute bottom-0 left-0 h-px w-full origin-left bg-primary/25"
                aria-hidden="true"
              />

              {/* ══ REGION B · HORIZONTAL WORK TRACK ══════════════════════
                  Masked at the entering edge so a card that is only half
                  inside the viewport dissolves into the paper instead of
                  being sliced through its own content. */}
              <div className="work-run-mask absolute inset-0 flex items-center">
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

                  {/* closing panel — the run's last stop */}
                  <div className="flex w-[min(40vw,460px)] shrink-0 flex-col justify-center border-l border-ink/10 pl-8 sm:pl-12">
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

              {/* Geometry readout — ?workDebug=1 only, never in production */}
              {debug ? (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-20"
                >
                  <span className="absolute inset-y-0 left-0 w-px bg-[#ff0000]" />
                  <span className="absolute inset-y-0 right-0 w-px bg-[#ff0000]" />
                  {/* the measured focal line, drawn where the maths put it */}
                  <span
                    ref={debugLineRef}
                    className="absolute inset-y-0 w-px bg-[#ff0000]"
                    style={{ left: "34%" }}
                  />
                  <span
                    ref={debugRef}
                    className="absolute top-2 left-2 rounded-sm bg-[#ff0000]/10 px-1 font-mono text-[10px] leading-tight whitespace-pre text-ink"
                  />
                </div>
              ) : null}
            </div>

            {/* ══ REGION C · FIXED WORK INDEX ════════════════════════════
                Its own grid cell, outside the work viewport. Fixed X, never a
                child of the track, never over a card. The rolling counter and
                the vertical index both read the same active project. */}
            <aside
              data-work-index-column
              aria-label="Work index"
              className="relative z-10 flex min-w-0 flex-col justify-center border-l border-ink/10 pl-5 sm:pl-7"
            >
              {/* Rolling number — each digit a masked rail of 0–9, shifted by
                  the run's own progress. Reverses with scroll because its
                  position is a pure function of progress. */}
              <div
                ref={counterWrapRef}
                className="flex items-baseline gap-2 pb-6"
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
                        <span key={`t${d}`} className="block leading-none">
                          {d}
                        </span>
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
                        <span key={`o${d}`} className="block leading-none">
                          {d}
                        </span>
                      ))}
                    </span>
                  </span>
                </span>
                <span className="text-[11px] font-medium text-ink-muted">
                  /{String(ordered.length).padStart(2, "0")}
                </span>
              </div>

              {/* The vertical index — one entry per project, each a real jump
                  to that project's measured focal position. */}
              <ol className="flex flex-col items-stretch gap-0.5">
                {ordered.map((project, i) => (
                  <li key={project.id}>
                    <button
                      type="button"
                      data-cursor
                      data-work-index-item
                      data-active="false"
                      aria-current="false"
                      aria-label={`Go to project ${i + 1} of ${ordered.length}: ${project.title}`}
                      onClick={() => goToCard(i)}
                      className="work-index-item group flex w-full items-baseline justify-end py-1 text-right"
                    >
                      <span className="work-index-number font-display text-[15px] italic leading-none">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </aside>
          </div>
        ) : (
          /* Stacked record — every screen where a pinned horizontal run
             would be awkward: touch devices, narrow widths, reduced motion.
             Same hierarchy, no horizontal geometry, so it cannot inherit the
             run's clipping. */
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
                      <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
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
