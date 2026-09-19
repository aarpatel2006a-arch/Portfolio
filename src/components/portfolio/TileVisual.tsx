import { useLayoutEffect, useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

type LayerKey = "grid" | "struct" | "data" | "bars" | "primary" | "fore";

/** Cursor-proximity depth per layer (x in px, y as a percentage of layer). */
const DEPTH: Record<LayerKey, { x: number; y: number }> = {
  grid: { x: 2, y: 0.4 },
  struct: { x: 3, y: 0.6 },
  data: { x: 4.5, y: 0.9 },
  bars: { x: 5.5, y: 1.1 },
  primary: { x: 6.5, y: 1.3 },
  fore: { x: 8.5, y: 1.7 },
};

/** Collects the animation layers of a tile, in reading order. */
function tileLayerTargets(root: HTMLElement | SVGElement) {
  const q = (selector: string) =>
    Array.from(root.querySelectorAll<SVGElement>(selector));
  return {
    grid: q('[data-tv="grid"]'),
    struct: q('[data-tv="struct"] > *'),
    data: q('[data-tv="data"] > *'),
    bars: q("[data-tv-bar]"),
    primary: q('[data-tv="primary"]'),
    fore: q('[data-tv="fore"]'),
    draws: q("[data-tv-draw]"),
  };
}

/**
 * The tile reveal: background appears, structure resolves, measured values
 * populate, the primary object settles, then foreground detail arrives.
 *
 * Returns a plain timeline with no scroll trigger of its own — `TileVisual`
 * attaches one. Because every value is written by a scrubbed timeline,
 * progress is a pure function of scroll position in both directions: reverse
 * the scroll and the layers disassemble in exact reverse.
 */
function buildTileReveal(
  root: HTMLElement | SVGElement,
  { compact = false }: { compact?: boolean } = {},
) {
  const s = compact ? 0.55 : 1;
  const t = tileLayerTargets(root);
  const tl = gsap.timeline();

  if (t.grid.length) {
    tl.fromTo(
      t.grid,
      { opacity: 0, y: 8 * s },
      { opacity: 1, y: 0, duration: 0.45, ease: "power2.out" },
      0,
    );
  }
  if (t.struct.length) {
    tl.fromTo(
      t.struct,
      { opacity: 0, y: 12 * s },
      { opacity: 1, y: 0, duration: 0.6, ease: "power2.out", stagger: 0.05 * s + 0.02 },
      0.08,
    );
  }
  if (t.data.length) {
    tl.fromTo(
      t.data,
      { opacity: 0, y: 14 * s },
      { opacity: 1, y: 0, duration: 0.7, ease: "power2.out", stagger: 0.04 },
      0.2,
    );
  }
  if (t.bars.length) {
    // Measured values grow out of their own starting point.
    tl.fromTo(
      t.bars,
      { scaleX: 0, opacity: 0.35, transformOrigin: "0% 50%" },
      { scaleX: 1, opacity: 1, duration: 0.9, ease: "power3.out", stagger: 0.09 },
      0.28,
    );
  }
  if (t.draws.length) {
    tl.fromTo(
      t.draws,
      { strokeDashoffset: 1, opacity: 0.35 },
      {
        strokeDashoffset: 0,
        opacity: 1,
        duration: 1,
        ease: "power1.inOut",
        stagger: 0.05,
      },
      0.3,
    );
  }
  if (t.primary.length) {
    tl.fromTo(
      t.primary,
      { opacity: 0, y: 16 * s, scale: 0.99 },
      { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: "power3.out" },
      0.4,
    );
  }
  if (t.fore.length) {
    tl.fromTo(
      t.fore,
      { opacity: 0, y: 6 * s },
      { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" },
      0.66,
    );
  }

  return tl;
}

type TileVisualProps = {
  /** The artwork: SVG content laid out in `data-tv-*` layers. */
  children: ReactNode;
  /** Identifier for the tile root (data attribute only). */
  name: string;
  className?: string;
  /** Drive the layer reveal from this tile's own scroll position. */
  animate?: boolean;
  /** Tighter distances for small tiles. */
  compact?: boolean;
  /** Pointer-proximity depth. Fine pointers only, subtle by design. */
  interactive?: boolean;
  start?: string;
  end?: string;
  /** Inset the artwork from the tile edges. */
  inset?: string;
};

/**
 * A tile visual — a designed, layered composition with a scroll-linked, fully
 * reversible internal animation and near-imperceptible pointer depth.
 *
 * Purely decorative: `aria-hidden`, and it never carries information that
 * isn't also available as real text elsewhere on the page. Tiles are
 * progressively enhanced — with reduced motion or without JS the artwork
 * simply renders complete.
 */
export function TileVisual({
  children,
  name,
  className,
  animate = true,
  compact = false,
  interactive = true,
  start = "top 92%",
  end = "top 48%",
  inset = "6%",
}: TileVisualProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const cleanups: Array<() => void> = [];

    if (!prefersReduced && animate) {
      const tl = buildTileReveal(root, { compact });
      const trigger = ScrollTrigger.create({
        trigger: root,
        start,
        end,
        scrub: 0.6,
        animation: tl,
        invalidateOnRefresh: true,
      });
      cleanups.push(() => {
        trigger.kill();
        tl.kill();
      });
    }

    if (
      !prefersReduced &&
      interactive &&
      typeof window !== "undefined" &&
      window.matchMedia("(pointer: fine)").matches
    ) {
      const host = root.parentElement ?? root;
      const t = tileLayerTargets(root);
      const layers = (
        [
          ["grid", t.grid],
          ["struct", t.struct],
          ["data", t.data],
          ["primary", t.primary],
          ["fore", t.fore],
        ] as Array<[LayerKey, SVGElement[]]>
      ).filter(([, els]) => els.length);
      const depth = compact ? 0.5 : 1;
      const target = { x: 0, y: 0 };
      const current = { x: 0, y: 0 };
      let inside = false;
      let running = false;

      const tick = () => {
        current.x += (target.x - current.x) * 0.14;
        current.y += (target.y - current.y) * 0.14;
        for (const [key, els] of layers) {
          gsap.set(els, {
            x: current.x * DEPTH[key].x * depth,
            yPercent: current.y * DEPTH[key].y * depth,
          });
        }
        const settled =
          Math.abs(target.x - current.x) < 0.01 &&
          Math.abs(target.y - current.y) < 0.01 &&
          !inside;
        if (settled) {
          current.x = 0;
          current.y = 0;
          for (const [, els] of layers) gsap.set(els, { x: 0, yPercent: 0 });
          stop();
        }
      };
      const startLoop = () => {
        if (running) return;
        running = true;
        gsap.ticker.add(tick);
      };
      const stop = () => {
        if (!running) return;
        running = false;
        gsap.ticker.remove(tick);
      };

      const clamp = gsap.utils.clamp(-1, 1);
      const onMove = (event: PointerEvent) => {
        const rect = host.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        target.x = clamp((event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2));
        target.y = clamp((event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2));
        startLoop();
      };
      const onEnter = () => {
        inside = true;
      };
      const onLeave = () => {
        inside = false;
        target.x = 0;
        target.y = 0;
        startLoop();
      };

      host.addEventListener("pointermove", onMove, { passive: true });
      host.addEventListener("pointerenter", onEnter, { passive: true });
      host.addEventListener("pointerleave", onLeave, { passive: true });

      cleanups.push(() => {
        host.removeEventListener("pointermove", onMove);
        host.removeEventListener("pointerenter", onEnter);
        host.removeEventListener("pointerleave", onLeave);
        stop();
        for (const [, els] of layers) gsap.set(els, { x: 0, yPercent: 0 });
      });
    }

    return () => {
      for (const cleanup of cleanups) cleanup();
    };
  }, [name, animate, compact, interactive, start, end, prefersReduced]);

  return (
    <div
      ref={rootRef}
      data-tile-visual={name}
      aria-hidden="true"
      className={cn(
        "pointer-events-none relative h-full w-full overflow-hidden",
        className,
      )}
    >
      <div className="absolute" style={{ inset }}>
        <svg
          viewBox="0 0 400 300"
          preserveAspectRatio="xMidYMid meet"
          className="h-full w-full"
        >
          {children}
        </svg>
      </div>
    </div>
  );
}
