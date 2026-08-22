import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type CursorState = "default" | "link" | "image" | "project" | "text" | "editable";

/**
 * Premium custom cursor: a precise dot with a trailing ring and contextual label.
 * States:
 *   default  — small dot + ring
 *   link     — ring expands, slight fill
 *   image    — ring + "VIEW" label
 *   project  — ring + "EXPLORE" label
 *   text     — ring + "READ" label (headings, large text)
 *   editable — compact ring for input fields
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
  const labelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled) return;

    document.documentElement.classList.add("custom-cursor-active");
    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let frame = 0;
    let pressing = false;
    let currentState: CursorState = "default";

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
      const catchUp = pressing ? 0.9 : 0.32;
      ringX += (mouseX - ringX) * catchUp;
      ringY += (mouseY - ringY) * catchUp;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
      if (labelRef.current) {
        labelRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      }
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
      target.closest("a, button, [role='button'], [data-cursor]") !== null;

    const isImage = (target: EventTarget | null) =>
      target instanceof Element &&
      target.closest("img, figure, [data-cursor-image]") !== null;

    const isProject = (target: EventTarget | null) =>
      target instanceof Element &&
      target.closest("[data-cursor-project]") !== null;

    const isText = (target: EventTarget | null) =>
      target instanceof Element &&
      target.closest("h1, h2, h3, h4, h5, h6, [data-cursor-text]") !== null;

    const resolveState = (target: EventTarget | null): CursorState => {
      if (isEditable(target)) return "editable";
      if (isProject(target)) return "project";
      if (isImage(target)) return "image";
      if (isText(target)) return "text";
      if (isInteractive(target)) return "link";
      return "default";
    };

    const over = (e: PointerEvent) => {
      const next = resolveState(e.target);
      if (next === currentState) return;
      currentState = next;
      if (ringRef.current) {
        ringRef.current.dataset.state = next;
      }
      if (labelRef.current) {
        labelRef.current.dataset.state = next;
        // Update label text
        const labels: Record<string, string> = {
          image: "VIEW",
          project: "EXPLORE",
          text: "READ",
        };
        labelRef.current.textContent = labels[next] ?? "";
      }
    };

    const down = () => {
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
      {/* Precise dot */}
      <div
        ref={dotRef}
        className="absolute left-0 top-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary transition-[width,height,background-color] duration-150"
        style={{ transform: "translate3d(-100px, -100px, 0)" }}
      />
      {/* Trailing ring — size/color driven by data-state */}
      <div
        ref={ringRef}
        data-state="default"
        data-press="false"
        className={cn(
          "absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full border will-change-transform",
          "transition-[width,height,opacity,border-color,background-color] duration-200 ease-out",
          // default
          "h-8 w-8 border-ink/25",
          // link → expand
          "data-[state=link]:h-12 data-[state=link]:w-12 data-[state=link]:border-primary/40 data-[state=link]:bg-primary/10",
          // image → medium + label
          "data-[state=image]:h-14 data-[state=image]:w-14 data-[state=image]:border-primary/35 data-[state=image]:bg-primary/5",
          // project → large
          "data-[state=project]:h-16 data-[state=project]:w-16 data-[state=project]:border-primary/30 data-[state=project]:bg-primary/5",
          // text → subtle
          "data-[state=text]:h-10 data-[state=text]:w-10 data-[state=text]:border-primary/30 data-[state=text]:bg-transparent",
          // editable → compact
          "data-[state=editable]:h-3.5 data-[state=editable]:w-3.5 data-[state=editable]:border-primary/45 data-[state=editable]:bg-transparent",
          // press
          "data-[press=true]:scale-[0.85]",
        )}
        style={{ transform: "translate3d(-100px, -100px, 0)" }}
      />
      {/* Contextual label — positioned below the ring */}
      <div
        ref={labelRef}
        data-cursor-label
        data-state="default"
        className="absolute left-0 top-0 -translate-x-1/2 whitespace-nowrap text-[10px] font-bold uppercase tracking-[0.18em] text-primary opacity-0 transition-[opacity] duration-200"
        style={{ transform: "translate3d(-100px, -100px, 0)", marginTop: "36px" }}
      />
    </div>
  );
}
