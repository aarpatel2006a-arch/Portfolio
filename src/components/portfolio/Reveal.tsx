import { useLayoutEffect, useRef, type ReactNode } from "react";
import { gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  once?: boolean;
  /** Use clip-path mask reveal instead of simple fade. */
  clip?: boolean;
};

/**
 * Premium editorial reveal — clip-path mask + fade + rise.
 * When `clip` is true (default), content is masked behind a tight inset
 * clip-path that expands to reveal the content from inside. This creates
 * the same editorial "page pull" effect used in Awwwards-level portfolios.
 * Under `prefers-reduced-motion` content renders untouched.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 32,
  once = true,
  clip = true,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReduced) return;

    const fromVars = clip
      ? { opacity: 0, y, clipPath: "inset(12% 0% 0% 0%)" }
      : { opacity: 0, y };
    const toVars = clip
      ? { opacity: 1, y: 0, clipPath: "inset(0% 0% 0% 0%)" }
      : { opacity: 1, y: 0 };

    const tween = gsap.fromTo(el, fromVars, {
      ...toVars,
      duration: 1,
      delay,
      ease: "power4.out",
      scrollTrigger: {
        trigger: el,
        start: "top 88%",
        once,
        onLeaveBack: once ? undefined : () => gsap.to(el, { ...fromVars, duration: 0.4, overwrite: true }),
        onEnter: once ? undefined : () => gsap.to(el, { ...toVars, duration: 1, delay, overwrite: true }),
      },
    });

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [prefersReduced, delay, y, once, clip]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
