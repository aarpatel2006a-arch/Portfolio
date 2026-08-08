import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Small, elegant cursor: a precise dot with a trailing ring.
 * States (via `data-cursor` on elements or interactive tags): link/button.
 * Never shown on touch devices or under reduced motion.
 */
export function CustomCursor() {
  const [enabled] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled) return;

    document.documentElement.classList.add("custom-cursor-active");
    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let frame = 0;
    let hovering = false;

    const move = (e: PointerEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      }
      if (!frame) {
        frame = requestAnimationFrame(loop);
      }
    };

    const loop = () => {
      // Faster catch-up (~3x) keeps the trail visible but snappy.
      ringX += (mouseX - ringX) * 0.32;
      ringY += (mouseY - ringY) * 0.32;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
      frame = 0;
    };

    const isInteractive = (target: EventTarget | null) =>
      target instanceof Element &&
      (target.closest("a, button, [role='button'], [data-cursor], input, textarea, select, label") !==
        null);

    const over = (e: PointerEvent) => {
      hovering = isInteractive(e.target);
      if (ringRef.current) {
        ringRef.current.dataset.hover = hovering ? "true" : "false";
      }
    };

    const down = () => {
      // Snap the ring to the exact click point so pressing never feels late.
      ringX = mouseX;
      ringY = mouseY;
      if (ringRef.current) {
        ringRef.current.dataset.press = "true";
        ringRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      }
    };
    const up = () => {
      if (ringRef.current) ringRef.current.dataset.press = "false";
    };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerover", over, { passive: true });
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);

    return () => {
      document.documentElement.classList.remove("custom-cursor-active");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      cancelAnimationFrame(frame);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[100]">
      <div
        ref={dotRef}
        className="absolute left-0 top-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary"
        style={{ transform: "translate3d(-100px, -100px, 0)" }}
      />
      <div
        ref={ringRef}
        data-hover="false"
        data-press="false"
        className={cn(
          "absolute left-0 top-0 h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border transition-[width,height,background-color,opacity] duration-150 ease-out",
          "border-ink/25",
          "data-[hover=true]:h-12 data-[hover=true]:w-12 data-[hover=true]:border-primary/40 data-[hover=true]:bg-primary/10",
          "data-[press=true]:scale-90",
        )}
        style={{ transform: "translate3d(-100px, -100px, 0)" }}
      />
    </div>
  );
}
