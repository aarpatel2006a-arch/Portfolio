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
    let editable = false;
    let pressing = false;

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
      // While clicking or dragging a selection the ring accelerates to the
      // pointer so it never teleports on press or lags mid-drag. Over text
      // fields it also catches up faster for caret placement. Elsewhere a
      // slower catch-up keeps the trail visible but snappy.
      const catchUp = pressing ? 0.9 : editable ? 0.55 : 0.32;
      ringX += (mouseX - ringX) * catchUp;
      ringY += (mouseY - ringY) * catchUp;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
      // Keep animating until the ring settles so release never leaves it
      // visibly off the pointer.
      const settled = Math.hypot(mouseX - ringX, mouseY - ringY) < 0.5;
      frame = settled ? 0 : requestAnimationFrame(loop);
    };

    const isEditable = (target: EventTarget | null) =>
      target instanceof Element &&
      target.closest(
        "input, textarea, [contenteditable='true'], [contenteditable='']",
      ) !== null;

    const isInteractive = (target: EventTarget | null) =>
      target instanceof Element &&
      (target.closest("a, button, [role='button'], [data-cursor], input, textarea, select, label") !==
        null);

    const over = (e: PointerEvent) => {
      // Editable fields get their own compact state — no big filled ring
      // drifting over the text while you type or select.
      editable = isEditable(e.target);
      hovering = !editable && isInteractive(e.target);
      if (ringRef.current) {
        ringRef.current.dataset.hover = hovering ? "true" : "false";
        ringRef.current.dataset.editable = editable ? "true" : "false";
      }
    };

    const down = () => {
      // Smooth press: accelerate the ring to the pointer instead of
      // teleporting it, and keep it hugging while clicking or selecting.
      pressing = true;
      if (ringRef.current) ringRef.current.dataset.press = "true";
      if (!frame) frame = requestAnimationFrame(loop);
    };
    const up = () => {
      pressing = false;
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
        data-editable="false"
        data-press="false"
        className={cn(
          "absolute left-0 top-0 h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border transition-[width,height,transform,background-color,opacity] duration-150 ease-out",
          "border-ink/25",
          "data-[hover=true]:h-12 data-[hover=true]:w-12 data-[hover=true]:border-primary/40 data-[hover=true]:bg-primary/10",
          "data-[editable=true]:h-3.5 data-[editable=true]:w-3.5 data-[editable=true]:border-primary/45 data-[editable=true]:bg-transparent",
          "data-[press=true]:scale-[0.85]",
        )}
        style={{ transform: "translate3d(-100px, -100px, 0)" }}
      />
    </div>
  );
}
