import { ArrowUp, ArrowUpRight } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { projects, type Project } from "@/data/projects";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { scrollToSection } from "@/lib/scroll";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

const pad = (n: number) => String(n).padStart(2, "0");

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
  index,
  onClose,
}: {
  project: Project | null;
  index: string;
  onClose: () => void;
}) {
  const items = project ? narrativeItems(project) : [];
  return (
    <Dialog open={project !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[85svh] overflow-y-auto border-ink/10 bg-background sm:max-w-3xl">
        {project && (
          <div className="px-0.5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-display text-2xl italic leading-none text-bronze">
                {index}
              </span>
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

/** The featured project — a full-width editorial magazine spread. */
function FeaturedCaseStudy({ project }: { project: Project }) {
  const items = narrativeItems(project);
  return (
    <Reveal>
      <article className="border-y border-ink/10">
        <div className="grid gap-10 py-12 md:grid-cols-12 md:gap-8 md:py-14">
          <div className="md:col-span-5">
            <div className="flex flex-wrap items-center gap-4">
              <span className="font-display text-3xl italic leading-none text-bronze">
                01
              </span>
              <span className="rounded-full border border-ink/15 px-3 py-1 text-[11px] font-semibold text-ink-soft">
                {project.kind}
              </span>
              <span className="eyebrow">{project.category}</span>
            </div>

            <h3 className="mt-7 text-3xl font-bold tracking-tight text-foreground sm:text-4xl md:text-[2.9rem] md:leading-[1.05]">
              {project.title}
            </h3>
            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-ink-soft">
              {project.excerpt}
            </p>

            {project.tools && project.tools.length > 0 ? (
              <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2">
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
              <div className="mt-8">
                <CredentialLink />
              </div>
            ) : null}
          </div>

          {/* Narrative accordion */}
          <div className="md:col-span-7">
            <Accordion
              type="multiple"
              defaultValue={items.length > 0 ? [items[0].label] : undefined}
              className="border-t border-ink/10"
            >
              {items.map((item) => (
                <AccordionItem
                  key={item.label}
                  value={item.label}
                  className="border-ink/10"
                >
                  <AccordionTrigger className="py-4 text-[12px] font-semibold uppercase tracking-[0.16em] text-ink-muted hover:text-foreground hover:no-underline">
                    {item.label}
                  </AccordionTrigger>
                  <AccordionContent>
                    {item.paras.map((paragraph, i) => (
                      <p
                        key={i}
                        className="text-[14px] leading-relaxed text-ink-soft"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

/**
 * The rest of the record.
 * Desktop (fine pointer, no reduced motion): vertical scroll drives a
 * horizontal editorial gallery (pinned with GSAP ScrollTrigger).
 * Mobile / reduced motion: a clean vertical editorial stack.
 */
function WorkGallery({
  projects: rest,
  onOpen,
}: {
  projects: Project[];
  onOpen: (project: Project) => void;
}) {
  const prefersReduced = usePrefersReducedMotion();
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (prefersReduced) return;
    const pin = pinRef.current;
    const track = trackRef.current;
    if (!pin || !track) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (pointer: fine)", () => {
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
        },
      });
      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    });

    const refresh = window.setTimeout(() => ScrollTrigger.refresh(), 400);
    return () => {
      window.clearTimeout(refresh);
      mm.revert();
    };
  }, [prefersReduced]);

  return (
    <>
      {/* ── Desktop pinned horizontal gallery ── */}
      <div
        ref={pinRef}
        className="relative hidden h-[100svh] items-center overflow-hidden lg:flex"
      >
        <div
          ref={trackRef}
          className="flex h-[64vh] w-max items-stretch will-change-transform"
        >
          {rest.map((project, i) => (
            <article
              key={project.id}
              className="flex h-full w-[min(74vw,740px)] shrink-0 flex-col justify-between border-l border-ink/10 pl-8 pr-6 sm:pl-12 sm:pr-10"
            >
              <div>
                <div className="flex items-center gap-4">
                  <span className="font-display text-5xl italic leading-none text-bronze">
                    {pad(i + 2)}
                  </span>
                  <span className="eyebrow">{project.kind}</span>
                </div>
                <h3 className="mt-7 max-w-xl text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                  {project.title}
                </h3>
                <p className="mt-4 max-w-lg text-[14.5px] leading-relaxed text-ink-soft">
                  {project.excerpt}
                </p>
              </div>

              <div>
                {project.tools && project.tools.length > 0 ? (
                  <ul className="flex flex-wrap gap-x-5 gap-y-2">
                    {project.tools.map((tool) => (
                      <li
                        key={tool}
                        className="text-[12px] font-medium text-ink-muted"
                      >
                        {tool}
                      </li>
                    ))}
                  </ul>
                ) : null}
                <div className="mt-6 flex items-center justify-between gap-4 border-t border-ink/10 pt-5">
                  <span className="eyebrow">{project.category}</span>
                  <button
                    type="button"
                    data-cursor
                    onClick={() => onOpen(project)}
                    className="group inline-flex items-center gap-2 text-[13px] font-semibold text-foreground"
                  >
                    Read case study
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}

          {/* tail panel */}
          <div className="flex w-[min(64vw,560px)] shrink-0 flex-col justify-center border-l border-ink/10 pl-8 sm:pl-12">
            <p className="font-display text-5xl italic leading-tight text-foreground">
              That&apos;s the record.
            </p>
            <button
              type="button"
              data-cursor
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="group mt-8 inline-flex items-center gap-2 text-[13px] font-semibold text-foreground"
            >
              Back to the beginning
              <ArrowUp className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Mobile / reduced-motion vertical stack ── */}
      <div className="lg:hidden">
        <ul className="border-t border-ink/10">
          {rest.map((project, i) => (
            <li key={project.id} className="border-b border-ink/10 py-8">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="font-display text-xl italic leading-none text-bronze">
                    {pad(i + 2)}
                  </span>
                  <span className="eyebrow">{project.kind}</span>
                </div>
                <button
                  type="button"
                  data-cursor
                  onClick={() => onOpen(project)}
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
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

export function SelectedWork() {
  const featured = projects.find((p) => p.featured) ?? projects[0];
  const rest = projects.filter((p) => p.id !== featured?.id);
  const [selected, setSelected] = useState<Project | null>(null);
  const selectedIndex = selected
    ? rest.findIndex((p) => p.id === selected.id)
    : -1;

  return (
    <Section
      id="work"
      index="06"
      eyebrow="Selected work"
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
      {featured ? <FeaturedCaseStudy project={featured} /> : null}

      <div className="mt-16">
        <Reveal>
          <p className="eyebrow mb-8 flex items-center gap-3">
            <span className="inline-block h-px w-8 bg-ink/25" aria-hidden="true" />
            The rest of the record
          </p>
        </Reveal>
        <WorkGallery projects={rest} onOpen={setSelected} />
      </div>

      <CaseStudyDialog
        project={selected}
        index={pad(selectedIndex + 2)}
        onClose={() => setSelected(null)}
      />
    </Section>
  );
}
