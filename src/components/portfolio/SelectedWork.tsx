import { projectCategories } from "@/data/projects";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

export function SelectedWork() {
  return (
    <Section
      id="work"
      eyebrow="Selected work · Act 05"
      title={
        <>
          Selected{" "}
          <span className="font-display font-normal italic text-cool">
            work.
          </span>
        </>
      }
    >
      <Reveal>
        <div className="glass relative overflow-hidden rounded-[2rem] px-7 py-16 text-center sm:px-12 sm:py-24">
          {/* soft radial emphasis */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-0 h-64 w-[130%] -translate-x-1/2"
            style={{
              background:
                "radial-gradient(50% 100% at 50% 0%, rgba(37,99,235,0.08), transparent 70%)",
            }}
          />
          <div aria-hidden="true" className="hairline absolute inset-x-8 top-0" />

          <p className="eyebrow">Case studies</p>
          <h3 className="mx-auto mt-6 max-w-2xl font-display text-4xl italic leading-[1.12] tracking-tight text-foreground sm:text-5xl md:text-6xl">
            Selected work is being curated.
          </h3>
          <p className="mx-auto mt-6 max-w-md text-[15px] leading-relaxed text-ink-muted">
            Case studies will be added as selected projects are developed and
            documented — with the full narrative: context, problem, research,
            analysis, approach, solution and outcome.
          </p>

          <div className="mt-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ink-muted">
              Case-study categories
            </p>
            <ul className="mx-auto mt-4 flex max-w-2xl flex-wrap items-center justify-center gap-2.5">
              {projectCategories.map((category) => (
                <li
                  key={category}
                  className="glass-chip rounded-full px-4 py-2 text-[12.5px] font-medium text-ink-soft"
                >
                  {category}
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-10 text-[12px] leading-relaxed text-ink-muted/80">
            Nothing on this page is invented — only verified work will be published here.
          </p>
        </div>
      </Reveal>
    </Section>
  );
}
