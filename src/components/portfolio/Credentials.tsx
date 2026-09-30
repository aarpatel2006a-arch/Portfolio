import { ArrowUpRight, BadgeCheck, ExternalLink, Loader2, X } from "lucide-react";
import { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { credentials, type Credential } from "@/data/credentials";
import { gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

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
}: {
  credential: Credential;
  index: number;
  /** Receives the card element so focus can be returned to it on close. */
  onOpen: (trigger: HTMLElement) => void;
}) {
  const rotations = [-1.4, 1, -0.8, 1.3, -1.2, 0.7, -1, 1.1, -0.6];
  const rotation = rotations[index % rotations.length];

  return (
    <button
      type="button"
      data-cursor
      onClick={(event) => onOpen(event.currentTarget)}
      aria-haspopup="dialog"
      className="group relative flex h-full w-[70vw] shrink-0 snap-start flex-col border border-ink/12 bg-card text-left shadow-[0_14px_40px_-26px_rgba(36,54,77,0.3)] transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_30px_70px_-30px_rgba(36,54,77,0.4)] sm:w-[44vw] md:w-full [transform:rotate(var(--rot))] hover:[transform:rotate(0deg)_scale(1.02)]"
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

  // Subtle scroll-linked parallax: the credential grid shifts slightly
  // upward as it enters the viewport, creating a cinematic depth effect
  useLayoutEffect(() => {
    if (prefersReduced) return;
    const grid = gridRef.current;
    if (!grid) return;

    const tween = gsap.fromTo(
      grid,
      { y: 30 },
      {
        y: -10,
        ease: "none",
        scrollTrigger: {
          trigger: grid,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.8,
        },
      },
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [prefersReduced]);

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
      {/* Editorial document gallery — snap-scroll on mobile, asymmetric grid on desktop.
          Each card uses clip-path reveal for an editorial page-turn entrance. */}
      <ul ref={gridRef} className="flex snap-x snap-mandatory gap-5 overflow-x-auto overscroll-x-contain pb-4 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:pb-0 lg:grid-cols-4 lg:gap-7 perspective-[1200px]">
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
