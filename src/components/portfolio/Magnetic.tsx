import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type MagneticProps = {
  children: ReactNode;
  className?: string;
  /** Maximum displacement as a fraction of the pointer offset. */
  strength?: number;
};

/**
 * Subtle magnetic pull toward the pointer. Desktop / fine-pointer only,
 * disabled under reduced motion, never affects layout.
 */
export function Magnetic({ children, className, strength = 0.28 }: MagneticProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    let frame = 0;
    let x = 0;
    let y = 0;

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      x = (e.clientX - (rect.left + rect.width / 2)) * strength;
      y = (e.clientY - (rect.top + rect.height / 2)) * strength;
      if (!frame) {
        frame = requestAnimationFrame(() => {
          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
          frame = 0;
        });
      }
    };

    const onLeave = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        el.style.transform = "translate3d(0, 0, 0)";
        frame = 0;
      });
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(frame);
    };
  }, [reduce, strength]);

  return (
    <span
      ref={ref}
      className={cn("inline-block will-change-transform", className)}
    >
      {children}
    </span>
  );
}
