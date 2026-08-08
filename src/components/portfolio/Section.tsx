import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

type SectionProps = {
  id: string;
  eyebrow: string;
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
  title,
  intro,
  children,
  className,
  wide,
}: SectionProps) {
  return (
    <section id={id} className={cn("relative scroll-mt-24 py-24 md:py-32", className)}>
      <div
        className={cn(
          "mx-auto px-5 sm:px-8",
          wide ? "max-w-[1360px]" : "max-w-[1180px]",
        )}
      >
        <div className="mb-12 md:mb-16 md:grid md:grid-cols-12 md:gap-8">
          <div className="md:col-span-4">
            <Reveal>
              <p className="eyebrow flex items-center gap-3">
                <span className="inline-block h-px w-8 bg-ink/25" aria-hidden="true" />
                {eyebrow}
              </p>
            </Reveal>
          </div>
          <div className="mt-5 md:col-span-8 md:mt-0">
            <Reveal delay={0.08}>
              <h2 className="max-w-3xl text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-foreground sm:text-4xl md:text-5xl">
                {title}
              </h2>
            </Reveal>
            {intro ? (
              <Reveal delay={0.16}>
                <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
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
