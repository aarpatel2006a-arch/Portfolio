import { ArrowUpRight, BadgeCheck, ExternalLink, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { credentials, type Credential } from "@/data/credentials";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

const typeTone: Record<Credential["type"], string> = {
  Program: "bg-primary/10 text-primary",
  Simulation: "bg-indigo-500/10 text-indigo-600",
  Credential: "bg-sky-500/10 text-sky-600",
};

/** Inline image viewer for certificate scans/photos (degrades gracefully while the file isn't uploaded). */
function CertificateImage({ file }: { file: string }) {
  const [status, setStatus] = useState<"checking" | "ready" | "missing">("checking");

  useEffect(() => {
    let cancelled = false;
    fetch(file, { method: "HEAD" })
      .then((res) => {
        if (!cancelled) setStatus(res.ok ? "ready" : "missing");
      })
      .catch(() => {
        if (!cancelled) setStatus("missing");
      });
    return () => {
      cancelled = true;
    };
  }, [file]);

  if (status === "checking") {
    return (
      <div className="flex h-48 items-center justify-center rounded-xl border border-ink/8 bg-white/50">
        <span className="flex items-center gap-2 text-[13px] text-ink-muted">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Checking certificate…
        </span>
      </div>
    );
  }

  if (status === "missing") {
    return (
      <div className="rounded-xl border border-amber-200/70 bg-amber-50/70 px-4 py-5 text-[13px] leading-relaxed text-amber-800">
        The certificate image hasn&apos;t been added to the project yet. Drop it
        into{" "}
        <code className="rounded bg-white/70 px-1.5 py-0.5 text-[12px] font-semibold">
          public/certificates/{file.split("/").pop()}
        </code>{" "}
        and it will appear here automatically.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-ink/8 bg-white/60">
      <img
        src={file}
        alt="Certificate"
        loading="lazy"
        className="max-h-[52vh] w-full object-contain"
      />
      <div className="flex items-center justify-between border-t border-ink/8 bg-white/70 px-4 py-3">
        <span className="text-[12px] font-medium uppercase tracking-wider text-ink-muted">
          Certificate
        </span>
        <a
          href={file}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor
          className="group inline-flex items-center gap-1.5 text-[13px] font-semibold text-primary hover:underline"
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
function CertificatePreview({ file }: { file: string }) {
  const [status, setStatus] = useState<"checking" | "ready" | "missing">("checking");

  useEffect(() => {
    let cancelled = false;
    fetch(file, { method: "HEAD" })
      .then((res) => {
        if (!cancelled) setStatus(res.ok ? "ready" : "missing");
      })
      .catch(() => {
        if (!cancelled) setStatus("missing");
      });
    return () => {
      cancelled = true;
    };
  }, [file]);

  if (status === "checking") {
    return (
      <div className="flex h-48 items-center justify-center rounded-xl border border-ink/8 bg-white/50">
        <span className="flex items-center gap-2 text-[13px] text-ink-muted">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Checking certificate…
        </span>
      </div>
    );
  }

  if (status === "missing") {
    return (
      <div className="rounded-xl border border-amber-200/70 bg-amber-50/70 px-4 py-5 text-[13px] leading-relaxed text-amber-800">
        The certificate PDF isn&apos;t reachable at{" "}
        <code className="rounded bg-white/70 px-1.5 py-0.5 text-[12px] font-semibold">
          {file}
        </code>
        . The site expects it at{" "}
        <code className="rounded bg-white/70 px-1.5 py-0.5 text-[12px] font-semibold">
          public/certificates/{file.split("/").pop()}
        </code>
        {" "}— drop it there and refresh.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-ink/8 bg-white/60">
      <iframe
        src={file}
        title="Certificate preview"
        className="h-[52vh] w-full"
      />
      <div className="flex items-center justify-between border-t border-ink/8 bg-white/70 px-4 py-3">
        <span className="text-[12px] font-medium uppercase tracking-wider text-ink-muted">
          Certificate
        </span>
        <a
          href={file}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor
          className="group inline-flex items-center gap-1.5 text-[13px] font-semibold text-primary hover:underline"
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

  return (
    <Section
      id="credentials"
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
    >
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {credentials.map((credential, i) => (
          <Reveal key={credential.id} delay={(i % 3) * 0.06}>
            <li className="h-full">
              <button
                type="button"
                data-cursor
                onClick={() => setSelected(credential)}
                aria-haspopup="dialog"
                className={cn(
                  "glass glass-hover group relative h-full w-full overflow-hidden rounded-3xl p-6 text-left sm:p-7",
                  credential.featured && "sm:col-span-1",
                )}
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                />
                <div className="flex items-start justify-between gap-3">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="eyebrow truncate">{credential.provider}</span>
                    {credential.badgeImage ? (
                      <img
                        src={credential.badgeImage}
                        alt="Verified badge"
                        title="Publicly verifiable badge"
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                        className="h-4 w-4 shrink-0 rounded-full object-cover ring-1 ring-ink/10"
                      />
                    ) : null}
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-ink-muted transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
                    aria-hidden="true"
                  />
                </div>

                <h3 className="mt-5 text-lg font-semibold leading-snug tracking-tight text-foreground">
                  {credential.title}
                </h3>

                <p className="mt-3 line-clamp-3 text-[13.5px] leading-relaxed text-ink-muted">
                  {credential.description}
                </p>

                <div className="mt-6 flex items-center justify-between border-t border-ink/8 pt-5">
                  <span
                    className={cn(
                      "rounded-full px-3 py-1 text-[11px] font-semibold",
                      typeTone[credential.type],
                    )}
                  >
                    {credential.type}
                  </span>
                  <span className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                    <BadgeCheck className="h-3.5 w-3.5 text-primary/70" aria-hidden="true" />
                  {credential.certificateFile ||
                  credential.certificateImage ||
                  credential.badgeImage
                    ? "View"
                    : "Details"}
                  </span>
                </div>
              </button>
            </li>
          </Reveal>
        ))}

        {/* editorial note tile */}
        <Reveal delay={0.12}>
          <li className="h-full">
            <div className="glass-soft flex h-full min-h-[220px] flex-col justify-between rounded-3xl border-dashed p-6 sm:p-7">
              <p className="font-display text-2xl italic leading-snug text-ink-soft">
                &quot;Credentials are proof of curiosity — not a substitute for
                the work.&quot;
              </p>
              <p className="mt-6 text-[12.5px] leading-relaxed text-ink-muted">
                Every certificate and badge on this page is real and
                individually verifiable. Nothing here is invented.
              </p>
            </div>
          </li>
        </Reveal>
      </ul>

      {/* Detail dialog */}
      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent            className={cn(
              "glass max-h-[min(85svh,720px)] overflow-y-auto border-white/70",
              selected?.certificateFile || selected?.certificateImage
                ? "sm:max-w-3xl"
                : "sm:max-w-lg",
            )}
        >
          {selected && (
            <>
              <DialogHeader>
                <div className="mb-2 flex items-center gap-3">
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
                <DialogTitle className="text-xl tracking-tight">
                  {selected.title}
                </DialogTitle>
                <DialogDescription className="pt-3 text-[14px] leading-relaxed text-ink-soft">
                  {selected.description}
                </DialogDescription>
              </DialogHeader>

              {selected.certificateFile ? (
                <CertificatePreview
                  key={selected.certificateFile}
                  file={selected.certificateFile}
                />
              ) : selected.certificateImage ? (
                <CertificateImage
                  key={selected.certificateImage}
                  file={selected.certificateImage}
                />
              ) : selected.badgeImage && selected.verificationUrl ? (
                <div className="flex flex-col items-center gap-5 rounded-xl border border-ink/8 bg-white/50 p-6 text-center sm:flex-row sm:text-left">
                  <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/80 bg-gradient-to-br from-primary/15 to-sky-400/15 shadow-[0_18px_40px_-18px_rgba(37,99,235,0.45)]">
                    <span
                      aria-hidden="true"
                      className="font-display text-3xl italic text-primary/70"
                    >
                      {selected.provider.charAt(0)}
                    </span>
                    <img
                      src={selected.badgeImage}
                      alt={`${selected.title} badge`}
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
                      className="group mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-primary hover:underline"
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
                <div className="rounded-xl border border-ink/8 bg-white/50 px-5 py-4">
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
                    className="group mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-primary hover:underline"
                  >
                    Verify certificate
                    <ExternalLink
                      className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </a>
                </div>
              ) : (
                <p className="rounded-xl border border-ink/8 bg-white/50 px-4 py-3 text-[12.5px] leading-relaxed text-ink-muted">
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
