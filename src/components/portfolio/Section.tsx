import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { AnimatedText } from "./AnimatedText";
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

/** IntersectionObserver-driven rule that draws across when the section enters view. */
function SectionRule() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.setAttribute("data-visible", "");
          io.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="absolute top-0 left-1/2 h-px w-[min(200px,40vw)] -translate-x-1/2 origin-center bg-ink/8 section-rule"
    />
  );
}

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
    <section
      id={id}
      className={cn("relative scroll-mt-20 py-24 md:py-32", className)}
    >
      {/* Subtle horizontal rule that draws across as the section enters */}
      <SectionRule />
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
              delay={0.08}
              stagger={0.06}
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
