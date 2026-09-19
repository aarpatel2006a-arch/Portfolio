import { useEffect } from "react";
import { pauseSmoothScroll, resumeSmoothScroll } from "@/lib/scroll";

/**
 * Pauses the page's smooth-scroll engine while a modal owns the interaction,
 * and restores it the moment the modal closes.
 *
 * Why this is needed: Lenis listens for `wheel` on the document and calls
 * `preventDefault()` to drive its own virtual scrolling. That single call is
 * what stops a modal's scroll container from responding to the mouse wheel —
 * the gesture is consumed by the page behind it. Pausing the engine releases
 * the wheel, and the modal's own `[data-lenis-prevent]` scroll area keeps
 * native scrolling (wheel, trackpad, touch, keyboard) working.
 *
 * The underlying pause is ref counted, so opening one overlay from another —
 * or opening the same one repeatedly — never resumes the page early or leaves
 * it permanently paused.
 */
export function useSmoothScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    pauseSmoothScroll();
    return () => resumeSmoothScroll();
  }, [active]);
}
