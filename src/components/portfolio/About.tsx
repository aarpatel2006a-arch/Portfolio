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
      index="01"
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
        <div className="md:col-span-8 md:col-start-5">
          <Reveal>
            <div className="space-y-6 text-[15.5px] leading-relaxed text-ink-soft md:text-[17px]">
              <p className="text-xl font-semibold leading-snug tracking-tight text-foreground md:text-2xl">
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

          {/* Thesis strip — editorial manifesto row */}
          <Reveal delay={0.12}>
            <div className="mt-14">
              <p className="eyebrow mb-8">The working thesis</p>
              <ol className="grid gap-0 border-y border-ink/10 sm:grid-cols-4 sm:divide-x sm:divide-ink/10">
                {pillars.map((p) => (
                  <li key={p.n} className="py-6 sm:px-6 sm:first:pl-0">
                    <span className="font-display text-xl italic leading-none text-bronze">
                      {p.n}
                    </span>
                    <p className="mt-2.5 text-sm font-bold tracking-tight text-foreground">
                      {p.label}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>

          {/* Interests */}
          <Reveal delay={0.18}>
            <div className="mt-12">
              <p className="eyebrow mb-5">Open to opportunities in</p>
              <ul className="flex flex-wrap gap-x-7 gap-y-3">
                {interests.map((interest) => (
                  <li
                    key={interest}
                    className="link-underline cursor-default text-[13.5px] font-medium text-ink-soft transition-colors duration-300 hover:text-foreground"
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
