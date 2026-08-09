import { verifiedStats } from "@/data/personal";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

export function Statistics() {
  return (
    <Section
      id="statistics"
      eyebrow="Verified"
      title={
        <>
          Numbers that can be{" "}
          <span className="font-display font-normal italic text-cool">
            defended.
          </span>
        </>
      }
    >
      <dl className="grid gap-5 sm:grid-cols-3">
        {verifiedStats.map((stat, i) => (
          <Reveal key={stat.label} delay={i * 0.08}>
            <div className="glass glass-hover relative h-full overflow-hidden rounded-3xl p-7 sm:p-8">
              <dt>
                <span className="block font-display text-6xl italic leading-none text-foreground">
                  {stat.value}
                </span>
                <span className="mt-4 block text-sm font-semibold leading-snug text-foreground">
                  {stat.label}
                </span>
              </dt>
              <dd className="mt-2 text-[12.5px] leading-relaxed text-ink-muted">
                {stat.detail}
              </dd>
            </div>
          </Reveal>
        ))}
      </dl>
      <Reveal delay={0.2}>
        <p className="mt-6 text-[12px] text-ink-muted/80">
          Every figure above is directly verifiable from the record. No
          invented metrics — no inflated percentages.
        </p>
      </Reveal>
    </Section>
  );
}
