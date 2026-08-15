import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { AnimatedText } from "./AnimatedText";
import { Reveal } from "./Reveal";

type SectionProps = {
  id: string;
  eyebrow: string;
  /** Optional editorial index shown before the eyebrow (e.g. "01"). */
  index?: string;
  title: ReactNode;
  intro?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Wider container for gallery-style sections. */
  wide?: boolean;
};

export function Section({
  id,
  eyebrow,
  index,
  title,
  intro,
  children,
  className,
  wide,
}: SectionProps) {
  return (
    <section
      id={id}
      className={cn("relative scroll-mt-20 py-24 md:py-32", className)}
    >
      <div
        className={cn(
          "mx-auto px-5 sm:px-8",
          wide ? "max-w-[1360px]" : "max-w-[1240px]",
        )}
      >
        <div className="mb-14 md:mb-20 md:grid md:grid-cols-12 md:gap-8">
          <div className="md:col-span-3">
            <Reveal>
              <p className="flex items-center gap-3">
                {index ? (
                  <span className="section-index" aria-hidden="true">
                    {index}
                  </span>
                ) : null}
                <span
                  className="inline-block h-px w-10 bg-ink/25"
                  aria-hidden="true"
                />
                <span className="eyebrow">{eyebrow}</span>
              </p>
            </Reveal>
          </div>
          <div className="mt-6 md:col-span-9 md:mt-0">
            <AnimatedText
              as="h2"
              delay={0.06}
              className="max-w-4xl text-[clamp(2.25rem,5.2vw,4.25rem)] font-bold leading-[1.05] tracking-[-0.04em] text-foreground"
            >
              {title}
            </AnimatedText>
            {intro ? (
              <Reveal delay={0.2}>
                <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-ink-soft md:text-[17px]">
                  {intro}
                </p>
              </Reveal>
            ) : null}
          </div>
        </div>
        {children}
      </div>
    </section>
  );
}
