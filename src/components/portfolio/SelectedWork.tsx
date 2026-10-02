import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { projects, type Project } from "@/data/projects";
import { credentials, type Credential } from "@/data/credentials";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { scrollToSection } from "@/lib/scroll";
import { fileExists } from "@/lib/file-status";
import { useSmoothScrollLock } from "@/hooks/use-smooth-scroll-lock";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

/**
 * ─── SELECTED WORK ───────────────────────────────────────────────────────────
 * A plain vertical reading column. The section is built around ordinary page
 * scroll: projects stack downwards and the reader moves through them at the
 * same speed as the rest of the site.
 *
 * There is no pinned run, no horizontal track, no project index and no
 * numbering of any kind. The horizontal gallery lives in #credentials, where
 * the certificate documents belong.
 */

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

/** Link out to the certificate that backs this case study. */
function CredentialLink() {
  return (
    <a
      href="#credentials"
      data-cursor
      onClick={(e) => {
        e.preventDefault();
        scrollToSection("#credentials");
      }}
      className="group link-underline inline-flex items-center gap-1.5 text-[13px] font-semibold text-foreground"
    >
      View certificate
      <ArrowUpRight
        className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    </a>
  );
}

/**
 * The evidence plate: the case study's own certificate, shown as a document
 * lying on a sheet of paper, captioned with its provider and date. If the file
 * isn't reachable the plate says so plainly instead of showing a broken image.
 */
function EvidencePlate({ project }: { project: Project }) {
  const credential = evidenceFor(project);
  const src = credential?.certificateImage ?? credential?.badgeImage;
  const [available, setAvailable] = useState<boolean | null>(src ? null : false);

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

  if (!src || available === false) {
    return (
      <div className="flex aspect-[4/3] w-full items-center justify-center rounded-sm border border-ink/10 bg-card/50">
        <span className="px-4 text-center text-[12px] font-medium text-ink-muted">
          {src ? "Certificate unavailable" : "No certificate provided"}
        </span>
      </div>
    );
  }

  return (
    <figure className="work-parallax w-full">
      <div className="rounded-sm border border-ink/10 bg-[#fdfbf5] p-3 shadow-[0_18px_44px_-30px_rgba(36,54,77,0.5)]">
        <div className="mb-2.5 flex items-baseline justify-between gap-3 border-b border-ink/10 pb-2">
          <span className="truncate text-[10.5px] font-semibold tracking-[0.1em] text-ink/60 uppercase">
            {credential?.provider ?? "Completed credential"}
          </span>
          {credential?.date ? (
            <span className="shrink-0 text-[10.5px] font-medium text-ink/45">
              {credential.date}
            </span>
          ) : null}
        </div>
        <div className="flex aspect-[4/3] items-center justify-center overflow-hidden">
          <img
            src={src}
            alt={
              credential
                ? `${credential.title} certificate — ${credential.provider}`
                : `${project.title} certificate`
            }
            loading="lazy"
            data-plate-image
            className="max-h-full max-w-full object-contain"
          />
        </div>
      </div>
      {credential ? (
        <figcaption className="mt-2.5 text-[11.5px] leading-snug text-ink-muted">
          {credential.title}
        </figcaption>
      ) : null}
    </figure>
  );
}

/**
 * One case study as a full-width row: the record on the left, its certificate
 * on the right. Rows are separated by a hairline rule and alternate their
 * internal alignment so the column has a rhythm as it scrolls.
 */
function CaseStudyRow({
  project,
  flipped,
  onOpen,
}: {
  project: Project;
  flipped: boolean;
  onOpen: (trigger: HTMLElement) => void;
}) {
  return (
    <li data-work className="border-t border-ink/10 py-14 first:border-t-0 first:pt-0 md:py-20">
      <article className="grid items-start gap-8 md:grid-cols-12 md:gap-12">
        <div className={flipped ? "md:col-span-7 md:col-start-6" : "md:col-span-7"}>
          <p className="eyebrow">{project.category}</p>
          <h3 className="mt-4 max-w-2xl text-[clamp(1.6rem,3.4vw,2.5rem)] font-bold leading-[1.12] tracking-[-0.03em] text-foreground">
            {project.title}
          </h3>
          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-ink-soft md:text-[16.5px]">
            {project.excerpt}
          </p>

          {project.tools && project.tools.length > 0 ? (
            <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2">
              {project.tools.map((tool) => (
                <li key={tool} className="text-[12px] font-medium text-ink-muted">
                  {tool}
                </li>
              ))}
            </ul>
          ) : null}

          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
            <button
              type="button"
              data-cursor
              onClick={(event) => onOpen(event.currentTarget)}
              className="group inline-flex items-center gap-2 text-[13.5px] font-semibold text-foreground"
            >
              Read case study
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
            {project.credentialId ? <CredentialLink /> : null}
          </div>
        </div>

        <div className={flipped ? "md:col-span-4 md:col-start-1 md:row-start-1" : "md:col-span-4 md:col-start-9"}>
          <EvidencePlate project={project} />
        </div>
      </article>
    </li>
  );
}

/** The full case study, opened over the page from any project row. */
function CaseStudyDialog({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  const credential = project ? evidenceFor(project) : undefined;

  return (
    <Dialog open={project !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="modal-scroll block max-h-[min(86dvh,780px)] space-y-5 border-ink/10 bg-background sm:max-w-2xl"
      >
        {project ? (
          <>
            <div className="sticky top-0 z-10 -mx-6 -mt-6 border-b border-ink/10 bg-background px-6 pt-6 pb-4 text-left">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="eyebrow mb-2">
                    {project.kind} · {project.category}
                  </p>
                  <DialogTitle className="text-[1.35rem] leading-tight font-bold tracking-tight text-balance sm:text-2xl">
                    {project.title}
                  </DialogTitle>
                </div>
                <DialogClose
                  data-cursor
                  className="shrink-0 rounded-full border border-ink/15 p-2 text-ink-muted transition-colors hover:border-ink/35 hover:text-foreground"
                >
                  <span aria-hidden="true">&times;</span>
                  <span className="sr-only">Close</span>
                </DialogClose>
              </div>
            </div>

            <DialogDescription asChild>
              <div className="space-y-6">
                {narrativeItems(project).map((item) => (
                  <section key={item.label}>
                    <h3 className="mb-2 text-[12px] font-semibold tracking-[0.14em] text-bronze uppercase">
                      {item.label}
                    </h3>
                    <div className="space-y-3">
                      {item.paras.map((para) => (
                        <p
                          key={para}
                          className="text-[14px] leading-relaxed text-ink-soft"
                        >
                          {para}
                        </p>
                      ))}
                    </div>
                  </section>
                ))}

                {credential ? (
                  <div className="rounded-sm border border-ink/10 bg-card/60 p-5">
                    <p className="eyebrow mb-1.5">Evidence</p>
                    <p className="text-[13.5px] leading-relaxed text-ink-soft">
                      {credential.title} — {credential.provider}
                      {credential.date ? ` · ${credential.date}` : ""}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-3">
                      <CredentialLink />
                      {credential.verificationUrl ? (
                        <a
                          href={credential.verificationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-cursor
                          className="group inline-flex items-center gap-1.5 text-[13px] font-semibold text-foreground hover:underline"
                        >
                          Verify credential
                          <ArrowUpRight
                            className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </a>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </div>
            </DialogDescription>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

export function SelectedWork() {
  // Featured case study first, then the rest in dataset order. One continuous
  // list — no separate featured block, no duplicated entries.
  const featured = projects.find((p) => p.featured);
  const ordered = featured
    ? [featured, ...projects.filter((p) => p.id !== featured.id)]
    : projects;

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
      <ul className="flex flex-col">
        {ordered.map((project, i) => (
          <Reveal key={project.id} delay={i * 0.02} clip>
            <CaseStudyRow
              project={project}
              flipped={i % 2 === 1}
              onOpen={(trigger) => openCaseStudy(project, trigger)}
            />
          </Reveal>
        ))}
      </ul>

      <CaseStudyDialog project={selected} onClose={closeCaseStudy} />
    </Section>
  );
}
