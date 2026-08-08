import { Reveal } from "./Reveal";
import { Section } from "./Section";

const principles = [
  {
    n: "01",
    title: "Research",
    description: "Understand the problem before proposing the solution.",
    tags: ["Market Research", "Competitive Analysis", "Research Operations"],
  },
  {
    n: "02",
    title: "Analysis",
    description: "Turn information into structured insight.",
    tags: ["Financial Analysis", "Data Interpretation", "Business Reporting"],
  },
  {
    n: "03",
    title: "Strategy",
    description: "Connect analysis with business decisions.",
    tags: ["Business Analysis", "Stakeholder Management", "Business AI"],
  },
  {
    n: "04",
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
          <span className="font-display font-normal italic text-cool">think.</span>
        </>
      }
    >
      <ol className="border-t border-ink/10">
        {principles.map((principle, i) => (
          <Reveal key={principle.n} delay={i * 0.05}>
            <li className="group border-b border-ink/10">
              <div className="grid items-baseline gap-3 py-8 transition-colors duration-300 md:grid-cols-12 md:py-10">
                <span className="md:col-span-2 font-display text-2xl italic text-ink/30 transition-colors duration-300 group-hover:text-primary/60">
                  {principle.n}
                </span>
                <h3 className="md:col-span-3 text-2xl font-semibold tracking-tight text-foreground transition-transform duration-300 group-hover:translate-x-1 sm:text-3xl">
                  {principle.title}
                </h3>
                <p className="md:col-span-4 text-[15px] leading-relaxed text-ink-muted">
                  {principle.description}
                </p>
                <ul className="flex flex-wrap gap-2 md:col-span-3 md:justify-end">
                  {principle.tags.map((tag) => (
                    <li
                      key={tag}
                      className="glass-chip rounded-full px-3.5 py-1.5 text-[12px] font-medium text-ink-soft transition-all duration-300 group-hover:border-primary/25 group-hover:text-primary"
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
