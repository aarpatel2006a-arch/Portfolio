import { skillClusters } from "@/data/skills";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

export function Skills() {
  return (
    <Section
      id="skills"
      index="05"
      eyebrow="Capability"
      title={
        <>
          A capability{" "}
          <span className="font-display font-normal italic text-cool">
            ecosystem.
          </span>
        </>
      }
      intro="Skills are presented as capability clusters — not percentages. Because a real professional doesn't measure themselves with a progress bar."
    >
      <div className="border-t border-ink/10">
        {skillClusters.map((cluster, i) => (
          <Reveal key={cluster.id} delay={i * 0.05}>
            <div className="grid gap-6 border-b border-ink/10 py-10 md:grid-cols-12 md:gap-8 md:py-12">
              {/* Category */}
              <div className="md:col-span-4">
                <p className="flex items-baseline gap-4">
                  <span className="font-display text-3xl italic leading-none text-bronze">
                    {cluster.index}
                  </span>
                  <span className="text-xl font-bold tracking-tight text-foreground">
                    {cluster.label}
                  </span>
                </p>
                <p className="mt-3 max-w-sm text-[14px] leading-relaxed text-ink-muted">
                  {cluster.description}
                </p>
              </div>

              {/* Skills — typographic vocabulary */}
              <div className="md:col-span-8 md:border-l md:border-ink/10 md:pl-12">
                <ul className="flex flex-wrap gap-x-7 gap-y-3">
                  {cluster.skills.map((skill) => (
                    <li
                      key={skill}
                      data-cursor
                      className="link-underline cursor-default text-[14px] font-medium text-ink-soft transition-colors duration-300 hover:text-foreground"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
