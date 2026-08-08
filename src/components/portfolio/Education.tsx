import { GraduationCap } from "lucide-react";
import { education } from "@/data/education";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

export function Education() {
  return (
    <Section
      id="education"
      eyebrow="Foundation · Act 03"
      title={
        <>
          The academic{" "}
          <span className="font-display font-normal italic text-cool">
            foundation.
          </span>
        </>
      }
      intro="Formal training in Banking and Finance — the analytical base under every project and decision."
    >
      <Reveal>
        <article className="glass glass-hover rounded-3xl p-7 sm:p-10">
          <div className="grid gap-10 md:grid-cols-12 md:gap-8">
            {/* Institution */}
            <div className="md:col-span-4">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/80 bg-white/70 text-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
                  <GraduationCap className="h-6 w-6" />
                </span>
                <div>
                  <h3 className="text-xl font-semibold tracking-tight text-foreground">
                    {education.institution}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-primary">
                    {education.degree}
                  </p>
                  <p className="mt-0.5 text-[13px] text-ink-muted">
                    {education.specialization}
                  </p>
                  <p className="mt-3 text-[13px] font-medium text-ink-soft">
                    {education.period}
                  </p>
                </div>
              </div>
            </div>

            {/* GPA + coursework */}
            <div className="md:col-span-8 md:pl-6">
              <div className="flex items-baseline gap-4 border-b border-ink/8 pb-6">
                <span className="font-display text-5xl italic leading-none text-foreground md:text-6xl">
                  {education.gpa.split(" ")[0]}
                </span>
                <span className="text-sm font-medium text-ink-muted">
                  GPA / {education.gpa.split(" / ")[1]}
                </span>
              </div>
              <div className="mt-6">
                <p className="eyebrow mb-4">Relevant coursework</p>
                <ul className="flex flex-wrap gap-2.5">
                  {education.coursework.map((course) => (
                    <li
                      key={course}
                      className="glass-chip rounded-full px-4 py-2 text-[13px] font-medium text-ink-soft"
                    >
                      {course}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </article>
      </Reveal>
    </Section>
  );
}
