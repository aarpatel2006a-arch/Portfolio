import { ArrowUpRight } from "lucide-react";
import { projects, type Project } from "@/data/projects";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import { scrollToSection } from "@/lib/scroll";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

const kindTone: Record<Project["kind"], string> = {
  "Job simulation": "bg-indigo-500/10 text-indigo-600",
  "Learning path": "bg-sky-500/10 text-sky-600",
  "Case study": "bg-primary/10 text-primary",
};

function CaseStudyCard({ project, featured }: { project: Project; featured?: boolean }) {
  const items = [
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

  return (
    <Reveal>
      <article
        className={cn(
          "glass glass-hover relative h-full overflow-hidden rounded-3xl p-7 sm:p-9",
          featured && "md:col-span-2",
        )}
      >
        <span
          aria-hidden="true"
          className="absolute inset-x-7 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />
        <div className={cn(featured && "md:grid md:grid-cols-12 md:gap-10")}>
          {/* header / at-a-glance */}
          <div className={cn(featured && "md:col-span-5")}>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "rounded-full px-3 py-1 text-[11px] font-semibold",
                  kindTone[project.kind],
                )}
              >
                {project.kind}
              </span>
              <span className="rounded-full border border-ink/10 bg-white/60 px-3 py-1 text-[11px] font-semibold text-ink-muted">
                {project.category}
              </span>
            </div>

            <h3
              className={cn(
                "mt-4 font-semibold tracking-tight text-foreground",
                featured ? "text-2xl sm:text-3xl" : "text-xl",
              )}
            >
              {project.title}
            </h3>
            <p className="mt-3 text-[14px] leading-relaxed text-ink-muted">
              {project.excerpt}
            </p>

            {project.tools && project.tools.length > 0 ? (
              <div className="mt-5 flex flex-wrap gap-2">
                {project.tools.map((tool) => (
                  <span
                    key={tool}
                    className="glass-chip rounded-full px-3 py-1 text-[11.5px] font-medium text-ink-soft"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            ) : null}

            {project.credentialId ? (
              <a
                href="#credentials"
                data-cursor
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection("#credentials");
                }}
                className="group mt-6 inline-flex items-center gap-1.5 text-[13px] font-semibold text-primary"
              >
                Certificate in Credentials
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>
            ) : null}
          </div>

          {/* narrative */}
          <div className={cn("mt-6 md:mt-0", featured && "md:col-span-7")}>
            <Accordion type="multiple" className="border-t border-ink/8">
              {items.map((item) => (
                <AccordionItem
                  key={item.label}
                  value={item.label}
                  className="border-ink/8"
                >
                  <AccordionTrigger className="py-3.5 text-[12.5px] font-semibold uppercase tracking-[0.14em] text-ink-muted hover:text-foreground hover:no-underline">
                    {item.label}
                  </AccordionTrigger>
                  <AccordionContent>
                    {item.paras.map((paragraph, i) => (
                      <p
                        key={i}
                        className={cn(
                          "text-[14px] leading-relaxed text-ink-soft",
                          i > 0 && "mt-3",
                        )}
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

export function SelectedWork() {
  const featured = projects.find((p) => p.featured) ?? projects[0];
  const rest = projects.filter((p) => p.id !== featured?.id);

  return (
    <Section
      id="work"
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
    >
      {featured ? (
        <div className="grid gap-6 md:grid-cols-2">
          <CaseStudyCard project={featured} featured />
          {rest.map((project) => (
            <CaseStudyCard key={project.id} project={project} />
          ))}
        </div>
      ) : null}

      <Reveal>
        <p className="mt-10 text-center text-[12px] leading-relaxed text-ink-muted/80">
          Nothing on this page is invented — every case study maps to a
          verified simulation or credentialed learning path, viewable in
          Credentials.
        </p>
      </Reveal>
    </Section>
  );
}
