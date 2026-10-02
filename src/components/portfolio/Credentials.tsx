import { ArrowUpRight, BadgeCheck, ExternalLink, Loader2, X } from "lucide-react";
import { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { credentials, type Credential } from "@/data/credentials";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { SCRUB_FLOW } from "@/lib/motion";
import { scrollToY } from "@/lib/scroll";
import { useMediaQuery } from "@/hooks/use-media-query";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

/* ═══════════════════════════════════════════════════════════════════════════
 * CREDENTIALS · HORIZONTAL RUN GEOMETRY
 *
 * The certificate documents ride a horizontal track driven by the page's own
 * vertical scroll — the same Lenis + GSAP + ScrollTrigger architecture as the
 * rest of the site. No second Lenis, no wheel hijacking, no second rAF loop.
 *
 *   travel  = track.scrollWidth − viewport.clientWidth   (measured, not assumed)
 *   pin end = travel × PIN_RATIO                        (proportional to content)
 *
 * Every card reaches the same measured focal line, the active card is the one
 * whose centre is nearest that line, and the timeline is one reversible scrub —
 * so reversing the scroll reverses the run exactly, with no reset and no jump.
 * ═══════════════════════════════════════════════════════════════════════════ */

/** Where a card comes to rest: its centre this far into the viewport. */
const FOCAL_SHARE = 0.34;
/**
 * Vertical scroll granted per pixel of horizontal travel. A bare 1:1 ratio
 * moves certificates past the reader faster than they can be read, because a
 * 360px card only occupies a third of the viewport; this keeps each document
 * legible while still releasing promptly after the last one.
 */
const PIN_RATIO = 1.35;

const clamp01 = (value: number) => (value < 0 ? 0 : value > 1 ? 1 : value);

// pdf.js is heavy (~500 KB) — load it only when a certificate is actually
// opened, so the landing page's first load stays fast.
const ResumePdf = lazy(() =>
  import("./ResumePdf").then((m) => ({ default: m.ResumePdf })),
);
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { fileExists } from "@/lib/file-status";
import { useSmoothScrollLock } from "@/hooks/use-smooth-scroll-lock";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

/** Human label for a verification link — names Credly explicitly when the
 *  badge lives there (as requested for the McKinsey Forward badge). */
function verifyLabel(url: string, provider: string): string {
  return /credly\.com/i.test(url) ? "Verify on Credly" : `Verify on ${provider}`;
}

const typeTone: Record<Credential["type"], string> = {
  Program: "border border-ink/15 text-ink-soft",
  Simulation: "border border-ink/15 text-ink-soft",
  Credential: "border border-ink/15 text-ink-soft",
};

/** Document-style card cover (uses the certificate image when reachable). */
function DocumentCover({ credential }: { credential: Credential }) {
  const isExternal = /^https?:\/\//.test(credential.certificateImage ?? "");
  const [imgOk, setImgOk] = useState<boolean | null>(
    credential.certificateImage ? (isExternal ? true : null) : false,
  );

  useEffect(() => {
    if (!credential.certificateImage || isExternal) return;
    let cancelled = false;
    fileExists(credential.certificateImage).then((ok) => {
      if (!cancelled) setImgOk(ok);
    });
    return () => {
      cancelled = true;
    };
  }, [credential.certificateImage, isExternal]);

  return (
    <div className="relative flex aspect-[4/5] flex-col justify-between overflow-hidden border-b border-ink/10 bg-[#fdfbf5] p-5">
      {imgOk ? (
        /* Show the certificate in full — like a document lying on the tile,
           never a cropped close-up. Works for both landscape certificates
           (Forage) and portrait badges (SAP). If the image turns out to be
           missing or unreadable after all, fall back to the typographic
           cover instead of showing a broken-image icon. */
        <div className="flex h-full w-full items-center justify-center">
          <img
            src={credential.certificateImage}
            alt={`${credential.title} certificate`}
            loading="lazy"
            onError={() => setImgOk(false)}
            className="max-h-full max-w-full object-contain shadow-[0_16px_32px_-16px_rgba(36,54,77,0.42)]"
          />
        </div>
      ) : (
        <>
          <span className="eyebrow relative">{credential.provider}</span>
          <div className="relative">
            <p className="font-display text-[22px] italic leading-[1.15] text-foreground">
              {credential.title}
            </p>
            <p className="mt-3 text-[9.5px] font-semibold uppercase tracking-[0.22em] text-bronze">
              {credential.type}
              {credential.date ? ` · ${credential.date}` : ""}
            </p>
          </div>
        </>
      )}
    </div>
  );
}

/** Rotating document card in the editorial credential gallery.
 * Cards have a subtle static rotation (stacked-paper feel) that flattens
 * on hover, plus a clip-path reveal animation when they enter the viewport.
 * Credentials with a public verification link (e.g. Credly) show a
 * "Verified" badge that links straight to the issuer's verification page. */
function CredentialCard({
  credential,
  index,
  onOpen,
  layout = "grid",
}: {
  credential: Credential;
  index: number;
  /** Receives the card element so focus can be returned to it on close. */
  onOpen: (trigger: HTMLElement) => void;
  /** `grid` fills its cell in the stacked/grid layout; `track` is a fixed-width
   *  document in the horizontal run. */
  layout?: "grid" | "track";
}) {
  const rotations = [-1.4, 1, -0.8, 1.3, -1.2, 0.7, -1, 1.1, -0.6];
  const rotation = rotations[index % rotations.length];

  return (
    <button
      type="button"
      data-cursor
      data-credential-card
      onClick={(event) => onOpen(event.currentTarget)}
      aria-haspopup="dialog"
      aria-label={`View ${credential.title} — ${credential.provider}`}
      className={cn(
        "group relative flex h-full shrink-0 flex-col border border-ink/12 bg-card text-left shadow-[0_14px_40px_-26px_rgba(36,54,77,0.3)] transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_30px_70px_-30px_rgba(36,54,77,0.4)] [transform:rotate(var(--rot))] hover:[transform:rotate(0deg)_scale(1.02)]",
        layout === "track"
          ? "w-[min(70vw,340px)] snap-start"
          : "w-[70vw] snap-start sm:w-[44vw] md:w-full",
      )}
      style={{ "--rot": `${rotation}deg` } as CSSProperties}
    >
      {/* Archive binding spine — the one constant across every record tile */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-20 w-[3px] bg-bronze/25 transition-colors duration-500 group-hover:bg-bronze/55"
      />
      <DocumentCover credential={credential} />
      {credential.verificationUrl ? (
        <a
          href={credential.verificationUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor
          onClick={(e) => e.stopPropagation()}
          aria-label={`Verify “${credential.title}” on ${credential.provider}'s credential service`}
          className="absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-background/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-soft backdrop-blur-sm transition-colors duration-300 hover:border-bronze/50 hover:text-bronze"
        >
          <BadgeCheck
            className="h-3 w-3 text-bronze"
            aria-hidden="true"
          />
          Verified
        </a>
      ) : null}
      <div className="mt-auto flex items-center justify-between gap-3 px-5 py-3.5">
        <span className="truncate text-[12.5px] font-semibold text-foreground">
          {credential.provider}
        </span>
        <span className="flex shrink-0 items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted transition-colors duration-300 group-hover:text-primary">
          View
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </button>
  );
}

/** Inline image viewer for certificate scans/photos (degrades gracefully while the file isn't uploaded). */
function CertificateImage({ file, title }: { file: string; title?: string }) {
  const [status, setStatus] = useState<"checking" | "ready" | "missing">("checking");
  // Bumping the attempt re-runs the reachability check — the retry control.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fileExists(file).then((ok) => {
      if (!cancelled) setStatus(ok ? "ready" : "missing");
    });
    return () => {
      cancelled = true;
    };
  }, [file, attempt]);

  const retry = () => {
    setStatus("checking");
    setAttempt((n) => n + 1);
  };

  if (status === "checking") {
    return (
      <div className="flex h-48 items-center justify-center rounded-md border border-ink/10 bg-card/60">
        <span className="flex items-center gap-2 text-[13px] text-ink-muted">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Checking certificate…
        </span>
      </div>
    );
  }

  if (status === "missing") {
    return (
      <div className="rounded-md border border-amber-300/50 bg-amber-50/60 px-4 py-5 text-[13px] leading-relaxed text-amber-900">
        The certificate image isn&apos;t reachable at{" "}
        <code className="rounded bg-card px-1.5 py-0.5 text-[12px] font-semibold">
          {file}
        </code>
        . Drop it into{" "}
        <code className="rounded bg-card px-1.5 py-0.5 text-[12px] font-semibold">
          public/certificates/{file.split("/").pop()}
        </code>{" "}
        and it will appear here automatically.
        <button
          type="button"
          data-cursor
          onClick={retry}
          className="mt-3 block rounded-full border border-amber-900/30 px-4 py-1.5 text-[12px] font-semibold text-amber-900 transition-colors hover:bg-amber-900/10"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-md border border-ink/10 bg-card/70">
      <img
        src={file}
        alt={title ? `${title} — certificate document` : "Certificate document"}
        loading="lazy"
        className="max-h-[52vh] w-full object-contain"
      />
      <div className="flex items-center justify-between border-t border-ink/10 bg-card/80 px-4 py-3">
        <span className="text-[12px] font-medium uppercase tracking-wider text-ink-muted">
          Certificate
        </span>
        <a
          href={file}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor
          className="group inline-flex items-center gap-1.5 text-[13px] font-semibold text-foreground hover:underline"
        >
          Open full page
          <ExternalLink
            className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </a>
      </div>
    </div>
  );
}

/** Inline PDF viewer that degrades gracefully while the file isn't uploaded. */
function CertificatePreview({ file }: { file: string; title?: string }) {
  const [status, setStatus] = useState<"checking" | "ready" | "missing">("checking");
  // Bumping the attempt re-runs the reachability check — the retry control.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fileExists(file).then((ok) => {
      if (!cancelled) setStatus(ok ? "ready" : "missing");
    });
    return () => {
      cancelled = true;
    };
  }, [file, attempt]);

  const retry = () => {
    setStatus("checking");
    setAttempt((n) => n + 1);
  };

  if (status === "checking") {
    return (
      <div className="flex h-48 items-center justify-center rounded-md border border-ink/10 bg-card/60">
        <span className="flex items-center gap-2 text-[13px] text-ink-muted">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Checking certificate…
        </span>
      </div>
    );
  }

  if (status === "missing") {
    return (
      <div className="rounded-md border border-amber-300/50 bg-amber-50/60 px-4 py-5 text-[13px] leading-relaxed text-amber-900">
        The certificate PDF isn&apos;t reachable at{" "}
        <code className="rounded bg-card px-1.5 py-0.5 text-[12px] font-semibold">
          {file}
        </code>
        . The site expects it at{" "}
        <code className="rounded bg-card px-1.5 py-0.5 text-[12px] font-semibold">
          public/certificates/{file.split("/").pop()}
        </code>
        {" "}— drop it there and refresh.
        <button
          type="button"
          data-cursor
          onClick={retry}
          className="mt-3 block rounded-full border border-amber-900/30 px-4 py-1.5 text-[12px] font-semibold text-amber-900 transition-colors hover:bg-amber-900/10"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-md border border-ink/10 bg-card/70">
      <Suspense
        fallback={
          <div className="flex h-48 items-center justify-center">
            <span className="flex items-center gap-2 text-[13px] text-ink-muted">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Loading certificate…
            </span>
          </div>
        }
      >
        <ResumePdf file={file} />
      </Suspense>
      <div className="flex items-center justify-between border-t border-ink/10 bg-card/80 px-4 py-3">
        <span className="text-[12px] font-medium uppercase tracking-wider text-ink-muted">
          Certificate
        </span>
        <a
          href={file}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor
          className="group inline-flex items-center gap-1.5 text-[13px] font-semibold text-foreground hover:underline"
        >
          Open full page
          <ExternalLink
            className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </a>
      </div>
    </div>
  );
}

export function Credentials() {
  const [selected, setSelected] = useState<Credential | null>(null);
  const gridRef = useRef<HTMLUListElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  // The horizontal run only exists where it can be driven: fine pointer at
  // desktop width, without reduced motion. Everywhere else the cards stay in
  // their stacked/grid layout, which has no horizontal geometry to get wrong.
  const fineDesktop = useMediaQuery("(min-width: 1024px) and (pointer: fine)");
  const pinned = fineDesktop && !prefersReduced;

  const pinRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const dotsRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);
  const debugRef = useRef<HTMLSpanElement>(null);
  const debugLineRef = useRef<HTMLSpanElement>(null);
  const runTriggerRef = useRef<ScrollTrigger | null>(null);

  // ?workDebug=1 — draws the geometry so it can be checked, never on by
  // default and never part of the shipped design.
  const debug =
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).has("workDebug");

  // The card that opened the dialog, so focus goes back where it came from.
  const triggerRef = useRef<HTMLElement | null>(null);

  // While a credential is open the page's smooth-scroll engine is paused:
  // Lenis otherwise consumes the wheel before the dialog can scroll.
  useSmoothScrollLock(selected !== null);

  const openCredential = (credential: Credential, trigger: HTMLElement) => {
    triggerRef.current = trigger;
    setSelected(credential);
  };

  const closeCredential = () => {
    setSelected(null);
    // preventScroll keeps the page exactly where the reader left it.
    window.requestAnimationFrame(() =>
      triggerRef.current?.focus({ preventScroll: true }),
    );
  };

  /** Progress marks jump to a real measured focal point, never a guess. */
  const goToCard = (index: number) => {
    const trigger = runTriggerRef.current;
    if (!trigger) return;
    const span = trigger.end - trigger.start;
    if (span <= 0) return;
    // Card `i` is centred on the focal line after travelling its own share of
    // the track, so its resting scroll position is that same share of the run.
    const at = clamp01((index + 0.5) / credentials.length);
    scrollToY(trigger.start + span * at, 0.8);
  };

  /* ── THE HORIZONTAL RUN ────────────────────────────────────────────────
   * One measured, reversible scrub. Vertical page scroll drives the track's x
   * directly from 0 to −travel, where travel is measured from the track and
   * viewport themselves. The pin lasts exactly travel × PIN_RATIO, so the run
   * releases the moment the last certificate has passed — there is no dead
   * scroll zone and no scroll trap. */
  useLayoutEffect(() => {
    if (!pinned) return;
    const pin = pinRef.current;
    const viewportEl = viewportRef.current;
    const track = trackRef.current;
    if (!pin || !viewportEl || !track) return;

    const cardEls = Array.from(
      track.querySelectorAll<HTMLElement>("[data-credential-card]"),
    );
    const total = cardEls.length;
    if (total === 0) return;

    const dotEls = dotsRef.current
      ? Array.from(dotsRef.current.querySelectorAll<HTMLElement>("[data-dot]"))
      : [];

    const left = new Float64Array(total);
    const width = new Float64Array(total);
    const focalX = new Float64Array(total);
    let viewportWidth = 0;
    let trackWidth = 1;
    let travel = 0;
    let focalLine = 0;

    /** Cached geometry — read only in batched passes, never in the frame loop. */
    const measure = () => {
      viewportWidth = viewportEl.clientWidth;
      trackWidth = Math.max(1, track.scrollWidth);
      // Travel is measured from the TRACK against the VIEWPORT — never from
      // window.innerWidth, which would overshoot by the page's own margins.
      travel = Math.max(0, trackWidth - viewportWidth);
      focalLine = FOCAL_SHARE * viewportWidth;

      const box = viewportEl.getBoundingClientRect();
      // The live transform is SUBTRACTED to recover the offset-0 geometry the
      // focals are defined against, whatever the reader's current scroll is.
      const currentX = Number(gsap.getProperty(track, "x")) || 0;
      for (let i = 0; i < total; i++) {
        const rect = cardEls[i].getBoundingClientRect();
        left[i] = rect.left - box.left - currentX;
        width[i] = rect.width;
        focalX[i] = focalLine - (left[i] + width[i] / 2);
      }
      if (debug && debugLineRef.current) {
        debugLineRef.current.style.left = `${focalLine}px`;
      }
    };

    /**
     * ACTIVE CARD — one source of truth. The document whose rendered centre is
     * nearest the focal line is the active one; the progress marks and the debug
     * readout read this same value, so they can never disagree.
     */
    const activeFromX = (x: number) => {
      let best = 0;
      let bestDistance = Infinity;
      for (let i = 0; i < total; i++) {
        const distance = Math.abs(
          left[i] + x + width[i] / 2 - (left[i] + focalX[i] + width[i] / 2),
        );
        if (distance < bestDistance) {
          bestDistance = distance;
          best = i;
        }
      }
      return best;
    };

    let lastActive = -1;

    /* Everything on screen is a pure function of this one progress value, so
       the run reverses exactly with the scroll. */
    const render = (p: number) => {
      const x = -travel * p;
      gsap.set(track, { x });

      const active = activeFromX(x);
      for (let d = 0; d < dotEls.length; d++) {
        dotEls[d].dataset.active = d === active ? "true" : "false";
        dotEls[d].parentElement?.setAttribute(
          "aria-current",
          d === active ? "true" : "false",
        );
      }

      if (indicatorRef.current) {
        indicatorRef.current.style.transform = `scaleX(${p})`;
      }

      if (hintRef.current) {
        hintRef.current.style.opacity = String(clamp01(1 - p * 8));
      }

      if (debug && debugRef.current && active !== lastActive) {
        lastActive = active;
        debugRef.current.textContent = [
          `viewport ${Math.round(viewportWidth)} · track ${Math.round(trackWidth)} · travel ${Math.round(travel)}`,
          `focal line x ${Math.round(focalLine)} · offset ${Math.round(x)}`,
          `active ${active + 1} of ${total} · centre ${Math.round(left[active] + x + width[active] / 2)}`,
        ].join("\n");
      }
    };

    measure();

    const proxy = { p: 0 };
    const tween = gsap.to(proxy, {
      p: 1,
      ease: "none",
      onUpdate: () => render(proxy.p),
      scrollTrigger: {
        trigger: pin,
        start: "top top",
        // Pin length is derived from the measured travel, never a literal.
        end: () => "+=" + Math.max(1, travel * PIN_RATIO),
        pin: true,
        scrub: SCRUB_FLOW,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
    });
    runTriggerRef.current = tween.scrollTrigger ?? null;
    render(proxy.p);

    // Re-measure before every refresh recalculates positions — that covers
    // load, resize, orientation change and any layout shift.
    const onRefreshInit = () => measure();
    ScrollTrigger.addEventListener("refreshInit", onRefreshInit);

    // Recalculate once fonts and layout have settled.
    const settleTimer = window.setTimeout(() => ScrollTrigger.refresh(), 400);
    document.fonts?.ready
      .then(() => ScrollTrigger.refresh())
      .catch(() => {});

    return () => {
      window.clearTimeout(settleTimer);
      ScrollTrigger.removeEventListener("refreshInit", onRefreshInit);
      runTriggerRef.current = null;
      tween.scrollTrigger?.kill();
      tween.kill();
      gsap.set(track, { clearProps: "transform" });
    };
  }, [pinned, debug]);

  return (
    <Section
      id="credentials"
      index="05"
      eyebrow="Credentials"
      title={
        <>
          Credentials that extend the{" "}
          <span className="font-display font-normal italic text-cool">
            foundation.
          </span>
        </>
      }
      intro="Programs, simulations and credentials from McKinsey.org, Goldman Sachs, Siemens Mobility, SAP, BCG, Mastercard, Tata, Deloitte and J.P. Morgan — each labelled exactly as earned, with certificates and badges attached."
      wide
    >
      {pinned ? (
        /* ══ THE HORIZONTAL RUN ═════════════════════════════════════════
           Vertical scroll drives the track's translation. The track is measured
           against the viewport (never the window) and the pin lasts exactly as
           long as that measured travel, so after the last certificate the page
           simply carries on. */
        <div ref={pinRef} className="relative -mx-5 sm:-mx-8">
          <div
            ref={viewportRef}
            className="relative h-[74vh] min-h-[420px] overflow-hidden"
          >
            <div className="flex h-full items-center">
              <div
                ref={trackRef}
                data-credential-track
                className="flex h-full w-max items-stretch gap-6 pr-[12vw] pl-[max(4vw,32px)] will-change-transform lg:gap-8"
              >
                {credentials.map((credential, i) => (
                  <div key={credential.id} className="flex h-full py-2">
                    <CredentialCard
                      credential={credential}
                      index={i}
                      layout="track"
                      onOpen={(trigger) => openCredential(credential, trigger)}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Cue that vertical scroll drives the horizontal record */}
            <p
              ref={hintRef}
              className="pointer-events-none absolute bottom-6 left-[max(4vw,32px)] flex items-center gap-3 text-[10.5px] font-semibold tracking-[0.26em] text-ink-muted uppercase"
            >
              <ArrowUpRight
                className="h-3.5 w-3.5 rotate-90 text-bronze"
                aria-hidden="true"
              />
              Scroll to move through the certificates
            </p>

            {/* Progress marks — one per credential, each a real jump to that
                certificate's measured focal position. */}
            <div
              ref={dotsRef}
              role="group"
              aria-label="Certificate progress"
              className="absolute bottom-[1.6rem] left-1/2 flex -translate-x-1/2 items-center"
            >
              {credentials.map((credential, i) => (
                <button
                  key={credential.id}
                  type="button"
                  data-cursor
                  className="credential-dot_button -my-3 flex h-7 w-4 items-center justify-center"
                  aria-label={`Go to certificate ${i + 1} of ${credentials.length}: ${credential.title}`}
                  onClick={() => goToCard(i)}
                >
                  <span data-dot data-active="false" className="credential-dot block h-1 w-1 rounded-full bg-ink/20" />
                </button>
              ))}
            </div>

            <div
              ref={indicatorRef}
              className="absolute bottom-0 left-0 h-px w-full origin-left bg-primary/25"
              aria-hidden="true"
            />

            {/* Geometry readout — ?workDebug=1 only, never in production */}
            {debug ? (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20"
              >
                <span className="absolute inset-y-0 left-0 w-px bg-[#ff0000]" />
                <span className="absolute inset-y-0 right-0 w-px bg-[#ff0000]" />
                <span
                  ref={debugLineRef}
                  className="absolute inset-y-0 w-px bg-[#ff0000]"
                  style={{ left: `${FOCAL_SHARE * 100}%` }}
                />
                <span
                  ref={debugRef}
                  className="absolute top-2 left-2 rounded-sm bg-[#ff0000]/10 px-1 font-mono text-[10px] leading-tight whitespace-pre text-ink"
                />
              </div>
            ) : null}
          </div>
        </div>
      ) : (
        /* Stacked record — every screen where a pinned horizontal run would be
           awkward: touch devices, narrow widths, reduced motion. Snap-scroll on
           mobile, asymmetric grid from `md` up. */
        <ul
          ref={gridRef}
          className="flex snap-x snap-mandatory gap-5 overflow-x-auto overscroll-x-contain pb-4 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:pb-0 lg:grid-cols-4 lg:gap-7"
        >
          {credentials.map((credential, i) => (
            <Reveal key={credential.id} delay={(i % 4) * 0.06} clip>
              <li className="h-full py-1 md:py-0">
                <CredentialCard
                  credential={credential}
                  index={i}
                  onOpen={(trigger) => openCredential(credential, trigger)}
                />
              </li>
            </Reveal>
          ))}
        </ul>
      )}

      {/* Detail dialog */}
      <Dialog open={selected !== null} onOpenChange={(open) => !open && closeCredential()}>
        <DialogContent
          // The close control lives in the sticky header below, so it stays
          // reachable however far the certificate is scrolled.
          showCloseButton={false}
          className={cn(
            // `block` keeps the dialog itself as the one and only scroll
            // container; the header sticks to the top of it, so the title and
            // close button never scroll away with the content.
            "modal-scroll block max-h-[min(86dvh,760px)] space-y-4 border-ink/10 bg-background",
            selected?.certificateFile || selected?.certificateImage
              ? "sm:max-w-3xl"
              : "sm:max-w-lg",
          )}
        >
          {selected && (
            <>
              <DialogHeader className="sticky top-0 z-10 -mx-6 -mt-6 border-b border-ink/10 bg-background px-6 pt-6 pb-4 text-left">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="mb-2 flex flex-wrap items-center gap-3">
                      <span
                        className={cn(
                          "rounded-full px-3 py-1 text-[11px] font-semibold",
                          typeTone[selected.type],
                        )}
                      >
                        {selected.type}
                      </span>
                      <span className="text-xs font-medium text-ink-muted">
                        {selected.provider}
                        {selected.date ? (
                          <>
                            <span
                              className="mx-2 text-ink/25"
                              aria-hidden="true"
                            >
                              ·
                            </span>
                            {selected.date}
                          </>
                        ) : null}
                      </span>
                    </div>
                    <DialogTitle className="text-2xl font-bold tracking-tight">
                      {selected.title}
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
              </DialogHeader>

              {/* Sits in the scrolling body, not the sticky header, so a long
                  description can't push the close control out of reach. */}
              <DialogDescription className="text-[14px] leading-relaxed text-ink-soft">
                {selected.description}
              </DialogDescription>

              {selected.certificateFile ? (
                <>
                  <CertificatePreview
                    key={selected.certificateFile}
                    file={selected.certificateFile}
                    title={selected.title}
                  />
                  {selected.verificationUrl && (
                    <div className="mt-4 rounded-md border border-ink/10 bg-card/60 px-5 py-4">
                      <p className="eyebrow mb-2">Verifiable credential</p>
                      <a
                        href={selected.verificationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cursor
                        className="group mt-2 inline-flex items-center gap-1.5 text-[13px] font-semibold text-foreground hover:underline"
                      >
                        {verifyLabel(selected.verificationUrl, selected.provider)}
                        <ExternalLink
                          className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </a>
                    </div>
                  )}
                </>
              ) : selected.certificateImage ? (
                <>
                  <CertificateImage
                    key={selected.certificateImage}
                    file={selected.certificateImage}
                    title={selected.title}
                  />
                  {selected.verificationUrl && (
                    <div className="mt-4 rounded-md border border-ink/10 bg-card/60 px-5 py-4">
                      <p className="eyebrow mb-2">Verifiable credential</p>
                      <a
                        href={selected.verificationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cursor
                        className="group mt-2 inline-flex items-center gap-1.5 text-[13px] font-semibold text-foreground hover:underline"
                      >
                        {verifyLabel(selected.verificationUrl, selected.provider)}
                        <ExternalLink
                          className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </a>
                    </div>
                  )}
                </>
              ) : selected.badgeImage && selected.verificationUrl ? (
                <div className="flex flex-col items-center gap-5 rounded-md border border-ink/10 bg-card/60 p-6 text-center sm:flex-row sm:text-left">
                  <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border border-ink/15 bg-secondary">
                    <span
                      aria-hidden="true"
                      className="font-display text-3xl italic text-bronze"
                    >
                      {selected.provider.charAt(0)}
                    </span>
                    <img
                      src={selected.badgeImage}
                      alt={`${selected.title} — verified badge`}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                      className="absolute inset-0 h-full w-full rounded-full object-cover"
                    />
                  </div>
                  <div>
                    <p className="eyebrow mb-1">Verified badge</p>
                    <p className="text-[13px] leading-relaxed text-ink-muted">
                      Issued by {selected.provider} and publicly verifiable on
                      Credly.
                    </p>
                    <a
                      href={selected.verificationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor
                      className="group mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-foreground hover:underline"
                    >
                      Verify on Credly
                      <ExternalLink
                        className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </a>
                  </div>
                </div>
              ) : selected.verificationUrl ? (
                <div className="rounded-md border border-ink/10 bg-card/60 px-5 py-4">
                  <p className="eyebrow mb-2">Verifiable credential</p>
                  <p className="text-[13px] leading-relaxed text-ink-muted">
                    Issued by {selected.provider} and verifiable online via the
                    issuer&apos;s badge service.
                  </p>
                  <a
                    href={selected.verificationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor
                    className="group mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-foreground hover:underline"
                  >
                    Verify certificate
                    <ExternalLink
                      className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </a>
                </div>
              ) : (
                <p className="rounded-md border border-ink/10 bg-card/60 px-4 py-3 text-[12.5px] leading-relaxed text-ink-muted">
                  This {selected.type.toLowerCase()} is listed exactly as it was
                  earned. A verification link will be added if one becomes
                  available.
                </p>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </Section>
  );
}
