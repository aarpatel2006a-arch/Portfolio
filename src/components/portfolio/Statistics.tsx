import { verifiedStats } from "@/data/personal";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

export function Statistics() {
  return (
    <Section
      id="statistics"
      index="08"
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
      <dl className="grid border-y border-ink/10 sm:grid-cols-3 sm:divide-x sm:divide-ink/10">
        {verifiedStats.map((stat, i) => (
          <Reveal key={stat.label} delay={i * 0.08}>
            <div className="py-10 sm:px-8 sm:first:pl-0 sm:last:pr-0">
              <dt>
                <span className="block font-display text-6xl italic leading-none text-foreground sm:text-7xl">
                  {stat.value}
                </span>
                <span className="mt-4 block text-sm font-bold leading-snug tracking-tight text-foreground">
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
    </Section>
  );
}
