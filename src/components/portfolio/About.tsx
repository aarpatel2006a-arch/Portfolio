import { ArrowRight } from "lucide-react";
import { interests } from "@/data/personal";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

const pillars = [
  { n: "01", label: "Research" },
  { n: "02", label: "Analysis" },
  { n: "03", label: "Strategy" },
  { n: "04", label: "Execution" },
] as const;

export function About() {
  return (
    <Section
      id="about"
      eyebrow="About"
      title={
        <>
          A business mind shaped by{" "}
          <span className="font-display font-normal italic text-cool">
            research
          </span>
          , finance and execution.
        </>
      }
    >
      <div className="grid gap-12 md:grid-cols-12 md:gap-8">
        {/* Narrative */}
        <div className="md:col-span-7 md:col-start-5">
          <Reveal>
            <div className="space-y-6 text-base leading-relaxed text-ink-soft md:text-[17px]">
              <p>
                Aaryan Patel is a Business Administration professional
                specializing in Banking and Finance — with hands-on experience
                across business analysis, market research, research operations,
                reporting, process coordination and event management.
              </p>
              <p>
                His work has spanned three worlds that rarely touch: research
                discipline at the Indian Council of Social Science Research,
                analytical support in an investment advisory business, and
                live-event leadership at SAGE University. Together they shaped
                a simple conviction — that structure, evidence and clarity are
                what turn effort into outcomes.
              </p>
              <p>
                He is currently developing expertise in SAP S/4HANA Cloud,
                SAP Business AI and data analytics, and is focused on roles in
                business analysis, consulting, operations, financial services
                and research.
              </p>
            </div>
          </Reveal>

          {/* Thesis strip */}
          <Reveal delay={0.12}>
            <div className="glass-soft mt-10 rounded-2xl p-6 sm:p-7">
              <p className="eyebrow mb-5">The working thesis</p>
              <ol className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-2">
                {pillars.map((p, i) => (
                  <li key={p.n} className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-primary">
                      {p.n}
                    </span>
                    <span className="text-sm font-semibold text-foreground">
                      {p.label}
                    </span>
                    {i < pillars.length - 1 && (
                      <ArrowRight
                        className="ml-1 h-3.5 w-3.5 shrink-0 text-ink/30 sm:ml-2"
                        aria-hidden="true"
                      />
                    )}
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>

          {/* Interests */}
          <Reveal delay={0.18}>
            <div className="mt-10">
              <p className="eyebrow mb-4">Open to opportunities in</p>
              <ul className="flex flex-wrap gap-2.5">
                {interests.map((interest) => (
                  <li
                    key={interest}
                    className="glass-chip rounded-full px-4 py-2 text-[13px] font-medium text-ink-soft transition-all duration-300 hover:-translate-y-0.5 hover:text-primary"
                  >
                    {interest}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </Section>
  );
}
