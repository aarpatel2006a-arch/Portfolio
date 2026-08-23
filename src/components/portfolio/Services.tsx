import { useLayoutEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { services } from "@/data/services";
import { gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { Section } from "./Section";

/**
 * Premium Services section — editorial typography-driven presentation
 * of freelance web development capabilities. Each service reveals
 * with its own cinematic entrance as the user scrolls.
 */
export function Services() {
  const listRef = useRef<HTMLOListElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  // Cinematic sequential reveal: each service enters with its own
  // choreographed animation sequence
  useLayoutEffect(() => {
    if (prefersReduced) return;
    const list = listRef.current;
    if (!list) return;

    const items = Array.from(list.children) as HTMLElement[];
    const tweens = items.map((item, i) => {
      const title = item.querySelector("[data-service-title]") as HTMLElement | null;
      const desc = item.querySelector("[data-service-desc]") as HTMLElement | null;
      const caps = item.querySelector("[data-service-caps]") as HTMLElement | null;
      const cta = item.querySelector("[data-service-cta]") as HTMLElement | null;

      return gsap.timeline({
        scrollTrigger: {
          trigger: item,
          start: "top 85%",
          once: true,
        },
      })
        // Service container unmask
        .fromTo(item, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: "power4.out" }, 0)
        // Title slides in from left with horizontal displacement
        .fromTo(title, { x: -30, opacity: 0 }, { x: 0, opacity: 1, duration: 0.7, ease: "power3.out" }, 0.08)
        // Description enters from below
        .fromTo(desc, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "power2.out" }, 0.16)
        // Capabilities stagger in
        .fromTo(caps, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "power2.out" }, 0.24)
        // CTA fades in
        .fromTo(cta, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.4, ease: "power2.out" }, 0.3);
    });

    return () => {
      for (const t of tweens) {
        t.scrollTrigger?.kill();
        t.kill();
      }
    };
  }, [prefersReduced]);

  return (
    <Section
      id="services"
      eyebrow="Services"
      title={
        <>
          What I{" "}
          <span className="font-display font-normal italic text-cool">
            build.
          </span>
        </>
      }
      intro="Premium digital experiences — from landing pages to interactive portfolios, each project is crafted with the same attention to motion, typography, and conversion design."
      wide
    >
      <ol ref={listRef} className="border-t border-ink/10">
        {services.map((service, i) => (
          <li key={service.id} className="group border-b border-ink/10">
            <div className="grid items-start gap-6 py-10 transition-colors duration-300 md:grid-cols-12 md:gap-8 md:py-12">
              {/* Number + Title */}
              <div className="md:col-span-4">
                <div data-service-title className="flex items-baseline gap-4">
                  <span className="font-display text-lg italic text-bronze/70">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="text-2xl font-bold tracking-tight text-foreground transition-transform duration-300 group-hover:translate-x-1 sm:text-3xl">
                    {service.title}
                  </h3>
                </div>
                <p className="mt-1 ml-9 text-[12px] font-semibold uppercase tracking-[0.18em] text-ink-muted md:ml-0">
                  {service.category}
                </p>
              </div>

              {/* Description */}
              <div data-service-desc className="md:col-span-5">
                <p className="text-[15px] leading-relaxed text-ink-muted">
                  {service.description}
                </p>
              </div>

              {/* Capabilities + CTA */}
              <div className="md:col-span-3 md:text-right">
                <ul data-service-caps className="flex flex-wrap gap-x-5 gap-y-2 md:justify-end">
                  {service.capabilities.map((cap) => (
                    <li
                      key={cap}
                      className="text-[12.5px] font-medium text-ink-soft"
                    >
                      {cap}
                    </li>
                  ))}
                </ul>
                <div data-service-cta className="mt-5 md:justify-end flex">
                  <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-foreground opacity-0 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-1">
                    Discuss this
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
