import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Premium custom cursor: a precise dot with a trailing ring.
 * States: default, link, image, project, text, editable, modal, work, drag.
 * `work` and `drag` are owned by the pinned Selected Work run: entering it
 * says the section can be moved, pressing says it is being moved. The
 * electric blue appears only here, on the interaction layer.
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
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!enabled) return;

    document.documentElement.classList.add("custom-cursor-active");
    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let frame = 0;
    let pressing = false;
    let currentState = "default";

    const move = (e: PointerEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      }
      // The work run flips its own dragging state on press and release without
      // the pointer crossing into a new element, so those two states are
      // re-checked here — nothing else pays for a lookup per move.
      if (currentState === "work" || currentState === "drag") {
        const next = resolveState(e.target);
        if (next !== currentState) {
          currentState = next;
          applyState(next);
        }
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
      // The micro-label rides just outside the ring — one word, never a badge.
      if (labelRef.current) {
        labelRef.current.style.transform = `translate3d(${ringX + 24}px, ${ringY - 5}px, 0)`;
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

    // The pinned horizontal work run owns two extra states: inside it the
    // cursor says the section moves, and while the pointer is down and
    // dragging it says the movement is live.
    const workViewport = (target: EventTarget | null) =>
      target instanceof Element ? target.closest("[data-work-viewport]") : null;

    // Inside any modal the cursor simplifies (SCENE requirement): one quiet
    // "modal" state instead of the full contextual vocabulary.
    const isInsideModal = (target: EventTarget | null) =>
      target instanceof Element &&
      target.closest("[role='dialog'], [data-slot='dialog-content']") !== null;

    const resolveState = (target: EventTarget | null): string => {
      if (isInsideModal(target)) return "modal";
      if (isEditable(target)) return "editable";
      const viewport = workViewport(target);
      if (viewport) {
        // A real control inside the run still reads as a link, so both
        // signals survive: this is draggable, and this is a button.
        if (isInteractive(target)) return "link";
        return viewport.getAttribute("data-dragging") === "true" ? "drag" : "work";
      }
      if (isProject(target)) return "project";
      if (isImage(target)) return "image";
      if (isText(target)) return "text";
      if (isInteractive(target)) return "link";
      return "default";
    };

    const applyState = (next: string) => {
      if (ringRef.current) {
        ringRef.current.dataset.state = next;
      }
      if (dotRef.current) {
        dotRef.current.dataset.state = next;
      }
      if (labelRef.current) {
        labelRef.current.dataset.state = next;
      }
    };

    const over = (e: PointerEvent) => {
      const next = resolveState(e.target);
      if (next === currentState) return;
      currentState = next;
      applyState(next);
    };

    const down = (e: PointerEvent) => {
      pressing = true;
      if (ringRef.current) ringRef.current.dataset.press = "true";
      // The work run flips its own dragging attribute on pointerdown; re-read
      // the state so the ring turns blue in the same gesture.
      const next = resolveState(e.target);
      if (next !== currentState) {
        currentState = next;
        applyState(next);
      }
      if (!frame) frame = requestAnimationFrame(loop);
    };
    const up = (e: PointerEvent) => {
      pressing = false;
      if (ringRef.current) ringRef.current.dataset.press = "false";
      const next = resolveState(e.target);
      if (next !== currentState) {
        currentState = next;
        applyState(next);
      }
    };

    window.addEventListener("pointermove", move, { passive: true });
      window.addEventListener("pointerover", over, { passive: true });
      window.addEventListener("pointerdown", down, { passive: true });
      window.addEventListener("pointerup", up, { passive: true });
      window.addEventListener("pointercancel", up, { passive: true });

    return () => {
      document.documentElement.classList.remove("custom-cursor-active");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      cancelAnimationFrame(frame);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[100]">
      {/* Precise dot — ink at rest, warming toward the interaction blue */}
      <div
        ref={dotRef}
        data-state="default"
        className="cursor-dot absolute left-0 top-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full transition-[width,height,background-color] duration-150"
        style={{ transform: "translate3d(-100px, -100px, 0)" }}
      />
      {/* Trailing ring — size/color driven by data-state */}
      <div
        ref={ringRef}
        data-state="default"
        data-press="false"
        className={cn(
          "cursor-ring absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full border will-change-transform",
          "transition-[width,height,opacity,border-color,background-color] duration-200 ease-out",
          // default
          "h-8 w-8 border-ink/25",
          // link
          "data-[state=link]:h-12 data-[state=link]:w-12 data-[state=link]:bg-primary/10",
          // image
          "data-[state=image]:h-14 data-[state=image]:w-14 data-[state=image]:bg-primary/5",
          // project
          "data-[state=project]:h-16 data-[state=project]:w-16 data-[state=project]:bg-primary/5",
          // text
          "data-[state=text]:h-10 data-[state=text]:w-10 data-[state=text]:bg-transparent",
          // editable
          "data-[state=editable]:h-3.5 data-[state=editable]:w-3.5 data-[state=editable]:bg-transparent",
          // modal — simplified, quiet context inside dialogs
          "data-[state=modal]:h-6 data-[state=modal]:w-6 data-[state=modal]:border-ink/20 data-[state=modal]:bg-transparent",
          // press
          "data-[press=true]:scale-[0.85]",
        )}
        style={{ transform: "translate3d(-100px, -100px, 0)" }}
      />
      {/* Micro-label — one quiet word, only inside the draggable work run */}
      <span
        ref={labelRef}
        data-state="default"
        className="cursor-label absolute left-0 top-0 text-[9px] font-semibold tracking-[0.22em] whitespace-nowrap uppercase opacity-0 transition-opacity duration-200"
        style={{ transform: "translate3d(-100px, -100px, 0)" }}
      >
        Drag
      </span>
    </div>
  );
}
