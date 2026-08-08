import { ArrowRight } from "lucide-react";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

const principles = [
  {
    n: "01",
    title: "Research",
    description: "Understand the problem before proposing the solution.",
  },
  {
    n: "02",
    title: "Analysis",
    description: "Turn information into structured insight.",
  },
  {
    n: "03",
    title: "Strategy",
    description: "Connect analysis with business decisions.",
  },
  {
    n: "04",
    title: "Execution",
    description: "Translate ideas into practical action.",
  },
] as const;

export function HowIThink() {
  return (
    <Section
      id="think"
      eyebrow="Perspective · Act 02"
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
                <h3 className="md:col-span-4 text-2xl font-semibold tracking-tight text-foreground transition-transform duration-300 group-hover:translate-x-1 sm:text-3xl">
                  {principle.title}
                </h3>
                <p className="md:col-span-5 text-[15px] leading-relaxed text-ink-muted">
                  {principle.description}
                </p>
                <span className="hidden justify-self-end md:col-span-1 md:block">
                  <ArrowRight
                    className="h-4 w-4 text-ink/25 transition-all duration-300 group-hover:translate-x-1 group-hover:text-primary"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </li>
          </Reveal>
        ))}
      </ol>
    </Section>
  );
}
