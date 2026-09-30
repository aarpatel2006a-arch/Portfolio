import { education } from "@/data/education";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

export function Education({ sub = false }: { sub?: boolean }) {
  return (
    <Section
      id="education"
      index={sub ? undefined : "03"}
      eyebrow="Academic foundation"
      title={
        sub ? undefined : (
          <>
            The academic{" "}
            <span className="font-display font-normal italic text-cool">
              foundation.
            </span>
          </>
        )
      }
      intro={sub ? undefined : "Formal training in Banking and Finance — the analytical base under every project and decision."}
      sub={sub}
    >
      <Reveal>
        <article className="grid gap-10 border-y border-ink/10 py-12 md:grid-cols-12 md:gap-8 md:py-14">
          {/* Institution */}
          <div className="md:col-span-4">
            <p className="eyebrow">Institution</p>
            <h3 className="mt-3 text-2xl font-bold tracking-tight text-foreground">
              {education.institution}
            </h3>
            <p className="mt-2 text-[15px] font-semibold text-foreground">
              {education.degree}
            </p>
            <p className="mt-0.5 text-[13px] text-ink-muted">
              {education.specialization}
            </p>
            <p className="mt-4 text-[13px] font-medium text-ink-soft">
              {education.period}
            </p>
          </div>

          {/* GPA + coursework */}
          <div className="md:col-span-8 md:border-l md:border-ink/10 md:pl-12">
            <div className="flex items-baseline gap-4">
              <span className="font-display text-7xl italic leading-none text-foreground md:text-8xl">
                {education.gpa.split(" ")[0]}
              </span>
              <span className="text-sm font-medium text-ink-muted">
                GPA / {education.gpa.split(" / ")[1]}
              </span>
            </div>
            <div className="mt-9">
              <p className="eyebrow mb-4">Relevant coursework</p>
              <ul className="flex flex-wrap gap-x-7 gap-y-2.5">
                {education.coursework.map((course) => (
                  <li
                    key={course}
                    className="text-[13.5px] font-medium text-ink-soft"
                  >
                    {course}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </article>
      </Reveal>
    </Section>
  );
}
