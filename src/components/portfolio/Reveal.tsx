import { useLayoutEffect, useRef, type ReactNode } from "react";
import { gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  once?: boolean;
};

/**
 * Fade + rise reveal when the element scrolls into view.
 * GSAP + ScrollTrigger (once per element, cleaned up on unmount).
 * Under `prefers-reduced-motion` content renders untouched.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 28,
  once = true,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReduced) return;

    const tween = gsap.fromTo(
      el,
      { opacity: 0, y },
      {
        opacity: 1,
        y: 0,
        duration: 0.9,
        delay,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 85%",
          once,
          onLeaveBack: once ? undefined : () => gsap.to(el, { opacity: 0, y, duration: 0.4, overwrite: true }),
          onEnter: once ? undefined : () => gsap.to(el, { opacity: 1, y: 0, duration: 0.9, delay, overwrite: true }),
        },
      },
    );

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [prefersReduced, delay, y, once]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
