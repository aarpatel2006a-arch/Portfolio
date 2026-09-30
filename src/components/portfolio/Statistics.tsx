import { useEffect, useRef } from "react";
import { verifiedStats } from "@/data/personal";
import { gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

/** Counts a verified figure from 0 to its final value once it enters view. */
function CountUp({
  value,
  className,
}: {
  value: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const prefersReduced = usePrefersReducedMotion();
  const target = Number.parseFloat(value);
  const decimals = value.includes(".") ? 2 : 0;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReduced) {
      el.textContent = value;
      return;
    }
    // Scrubbed count: the figure is a direct function of scroll progress, so
    // scrolling back up winds the number back down instead of freezing it.
    const state = { n: 0 };
    const tween = gsap.to(state, {
      n: target,
      ease: "power1.out",
      scrollTrigger: {
        trigger: el,
        start: "top 92%",
        end: "top 58%",
        scrub: 0.6,
        invalidateOnRefresh: true,
      },
      onUpdate: () => {
        el.textContent = decimals
          ? state.n.toFixed(decimals)
          : String(Math.round(state.n));
      },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [prefersReduced, target, decimals, value]);

  return (
    <span ref={ref} className={className}>
      {value}
    </span>
  );
}

export function Statistics({ sub = false }: { sub?: boolean }) {
  return (
    <Section
      id="statistics"
      index={sub ? undefined : "08"}
      eyebrow="Verified"
      title={
        sub ? undefined : (
          <>
            Numbers that can be{" "}
            <span className="font-display font-normal italic text-cool">
              defended.
            </span>
          </>
        )
      }
      sub={sub}
    >
      <dl className="grid border-y border-ink/10 sm:grid-cols-3 sm:divide-x sm:divide-ink/10">
        {verifiedStats.map((stat, i) => (
          <Reveal key={stat.label} delay={i * 0.1} y={40}>
            <div className="py-10 sm:px-8 sm:first:pl-0 sm:last:pr-0">
              <dt>
                <CountUp
                  value={stat.value}
                  className="block font-display text-6xl italic leading-none text-foreground sm:text-7xl"
                />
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
