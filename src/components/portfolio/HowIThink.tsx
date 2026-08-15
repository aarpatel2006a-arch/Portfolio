import { Reveal } from "./Reveal";
import { Section } from "./Section";

const principles = [
  {
    title: "Research",
    description: "Understand the problem before proposing the solution.",
    tags: ["Market Research", "Competitive Analysis", "Research Operations"],
  },
  {
    title: "Analysis",
    description: "Turn information into structured insight.",
    tags: ["Financial Analysis", "Data Interpretation", "Business Reporting"],
  },
  {
    title: "Strategy",
    description: "Connect analysis with business decisions.",
    tags: ["Business Analysis", "Stakeholder Management", "Business AI"],
  },
  {
    title: "Execution",
    description: "Translate ideas into practical action.",
    tags: ["Process Coordination", "Event Operations", "Leadership"],
  },
] as const;

export function HowIThink() {
  return (
    <Section
      id="think"
      eyebrow="Perspective"
      title={
        <>
          How I{" "}
          <span className="font-display font-normal italic text-cool">
            think.
          </span>
        </>
      }
    >
      <ol className="border-t border-ink/10">
        {principles.map((principle, i) => (
          <Reveal key={principle.title} delay={i * 0.05}>
            <li className="group border-b border-ink/10">
              <div className="grid items-baseline gap-4 py-10 transition-colors duration-300 md:grid-cols-12 md:gap-8 md:py-12">
                <h3 className="text-2xl font-bold tracking-tight text-foreground transition-transform duration-300 group-hover:translate-x-1 md:col-span-5 sm:text-3xl">
                  {principle.title}
                </h3>
                <p className="text-[15px] leading-relaxed text-ink-muted md:col-span-4">
                  {principle.description}
                </p>
                <ul className="flex flex-wrap gap-x-6 gap-y-2.5 md:col-span-3 md:justify-end">
                  {principle.tags.map((tag) => (
                    <li
                      key={tag}
                      className="link-underline cursor-default text-[12.5px] font-medium text-ink-soft transition-colors duration-300 group-hover:text-foreground"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          </Reveal>
        ))}
      </ol>
    </Section>
  );
}
