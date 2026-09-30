import { useLayoutEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { site } from "@/data/personal";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

const pad = (n: number) => String(Math.round(n)).padStart(2, "0");

/**
 * ── SCENE 01 — THE WALL ─────────────────────────────────────────────────────
 *
 * The opening is a single continuous physical scene. The composition is
 * VISIBLE from the first frame (figure, wall, floor, grid, identity line —
 * nothing assembles out of nothing), and the load plays as one authored
 * sequence:
 *
 *   COMPOSITION → PREPARE → CONTACT → RESIST (character moves first, wall
 *   lags) → STRAIN → BREAKTHROUGH → THE WALL TRAVELS → CHARACTER EXITS
 *
 * Direction of cause-and-effect is strict: every wall response happens
 * AFTER a character action, with the character's displacement always
 * leading the wall's. Resistance is the point — the wall yields far less
 * than the force applied, and the final reveal is a single 150vw traveling
 * wipe: the wall is physically pushed across and off the viewport, and
 * whatever it stops covering is the site itself. There is no second layer,
 * no door-split, no fade.
 *
 * The character completes the action in pose (full lean, full extension)
 * as the world takes over — it does not vanish mid-frame. Under reduced
 * motion the same composition renders statically and releases quickly;
 * content is never trapped. Hard safety cap regardless.
 */
export function Preloader({ onDone }: { onDone: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const exitRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLSpanElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);

  // character parts
  const figureRef = useRef<SVGGElement>(null);
  const torsoRef = useRef<SVGGElement>(null);
  const headRef = useRef<SVGGElement>(null);
  const backArmRef = useRef<SVGGElement>(null);
  const backForearmRef = useRef<SVGGElement>(null);
  const frontArmRef = useRef<SVGGElement>(null);
  const frontForearmRef = useRef<SVGGElement>(null);
  const backLegRef = useRef<SVGGElement>(null);
  const frontLegRef = useRef<SVGGElement>(null);
  const dustRef = useRef<SVGGElement>(null);
  const strainRef = useRef<SVGGElement>(null);

  // the wall object inside the scene + the full-screen exit surface
  const wallObjRef = useRef<SVGGElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      onDone();
    };

    // Hard safety net — the scene can never trap the user.
    const safety = window.setTimeout(finish, 4600);

    if (prefersReduced) {
      // The same composition, static, brief hold, release.
      window.setTimeout(finish, 400);
      return () => {
        window.clearTimeout(safety);
        gsap.killTweensOf(root);
      };
    }

    const state = { value: 0 };
    const tick = () => {
      if (counterRef.current)
        counterRef.current.textContent = pad(state.value);
      if (lineRef.current)
        lineRef.current.style.transform = `scaleX(${state.value / 100})`;
    };
    const setStatus = (label: string) => {
      if (statusRef.current) statusRef.current.textContent = label;
    };

    const tl = gsap.timeline({
      defaults: { ease: "power2.inOut" },
      onComplete: () => {
        window.clearTimeout(safety);
        finish();
      },
    });

    /* ── 0.0–0.5 · COMPOSITION ─────────────────────────────────────────
       The scene is already present: floor, grid, wall, figure in neutral
       stance, identity line. A single quiet settle — the figure's weight
       arriving — is the only entrance movement. */
    tl.fromTo(
      figureRef.current,
      { y: -6 },
      { y: 0, duration: 0.45, ease: "power3.out" },
      0,
    )
      .to(
        figureRef.current,
        { y: -1.5, duration: 0.6, ease: "sine.inOut", yoyo: true, repeat: 1 },
        0.4,
      )
      .to(state, { value: 18, duration: 0.45, ease: "power1.inOut", onUpdate: tick }, 0.15)
      .add(() => setStatus("PREPARE"), 0.5);

    /* ── 0.55–1.05 · PREPARE ───────────────────────────────────────────
       The figure leans toward the wall and raises both arms into contact
       position. Legs stagger into a push stance. No wall response yet —
       nothing has been applied. */
    tl.to(torsoRef.current, { rotate: 15, y: 4, duration: 0.4, ease: "power2.inOut" }, 0.55)
      .to(headRef.current, { rotate: -7, x: 2, duration: 0.35, ease: "power2.inOut" }, 0.6)
      .to(backArmRef.current, { rotate: -54, duration: 0.4, ease: "power2.inOut" }, 0.58)
      .to(frontArmRef.current, { rotate: -46, duration: 0.4, ease: "power2.inOut" }, 0.62)
      .to(backForearmRef.current, { rotate: 26, duration: 0.35, ease: "power2.inOut" }, 0.64)
      .to(frontForearmRef.current, { rotate: 32, duration: 0.35, ease: "power2.inOut" }, 0.68)
      .to(backLegRef.current, { rotate: -8, duration: 0.35, ease: "power2.inOut" }, 0.64)
      .to(frontLegRef.current, { rotate: 9, duration: 0.35, ease: "power2.inOut" }, 0.64)
      .to(state, { value: 34, duration: 0.4, ease: "power1.inOut", onUpdate: tick }, 0.7)
      .add(() => setStatus("PUSH"), 1.05);

    /* ── 1.1–1.6 · CONTACT / FIRST RESISTANCE ──────────────────────────
       The figure drives forward — and the wall gives almost nothing.
       Character displacement leads; wall lag is the visible physics:
       figure advances ~14px while the wall yields 2px and shudders. */
    tl.to(torsoRef.current, { rotate: 24, x: 12, duration: 0.35, ease: "power3.in" }, 1.1)
      .to(figureRef.current, { x: 6, duration: 0.35, ease: "power3.in" }, 1.1)
      .to(backArmRef.current, { rotate: -70, duration: 0.3, ease: "power3.in" }, 1.1)
      .to(frontArmRef.current, { rotate: -62, duration: 0.3, ease: "power3.in" }, 1.14)
      .to(backForearmRef.current, { rotate: 8, duration: 0.25, ease: "power3.in" }, 1.15)
      .to(frontForearmRef.current, { rotate: 12, duration: 0.25, ease: "power3.in" }, 1.19)
      .to(backLegRef.current, { rotate: -15, duration: 0.3, ease: "power2.inOut" }, 1.15)
      .to(frontLegRef.current, { rotate: 17, duration: 0.3, ease: "power2.inOut" }, 1.15)
      // wall: barely moves — 2px give + shudder, well after the figure moves
      .to(wallObjRef.current, { x: 2, duration: 0.12, ease: "power2.out" }, 1.32)
      .to(wallObjRef.current, { x: -0.5, duration: 0.08, ease: "sine.inOut" }, 1.44)
      .to(wallObjRef.current, { x: 1, duration: 0.08, ease: "sine.inOut" }, 1.52)
      .fromTo(dustRef.current, { opacity: 0 }, { opacity: 1, duration: 0.2 }, 1.3)
      .to(state, { value: 48, duration: 0.35, ease: "power1.in", onUpdate: tick }, 1.3)
      .add(() => setStatus("RESIST"), 1.6);

    /* ── 1.7–2.9 · STRAIN ──────────────────────────────────────────────
       Maximum effort against immovable mass: deeper compression, the
       whole figure quivering through the forearms, the wall leaning just
       1° before holding. Progress inches — the wall does not care. */
    tl.to(torsoRef.current, { rotate: 27, x: 15, scale: 0.985, duration: 0.3, ease: "power2.in" }, 1.7)
      .to(figureRef.current, { x: 9, duration: 0.3, ease: "power2.in" }, 1.7)
      .to(backArmRef.current, { rotate: -76, duration: 0.25, ease: "power2.in" }, 1.7)
      .to(frontArmRef.current, { rotate: -68, duration: 0.25, ease: "power2.in" }, 1.74)
      // quiver — forearms oscillate under load
      .to(backForearmRef.current, { rotate: 0, duration: 0.16, ease: "sine.inOut" }, 1.9)
      .to(backForearmRef.current, { rotate: 6, duration: 0.16, ease: "sine.inOut" }, 2.06)
      .to(backForearmRef.current, { rotate: 1, duration: 0.16, ease: "sine.inOut" }, 2.22)
      .to(backForearmRef.current, { rotate: 5, duration: 0.16, ease: "sine.inOut" }, 2.38)
      .to(frontForearmRef.current, { rotate: 5, duration: 0.16, ease: "sine.inOut" }, 1.95)
      .to(frontForearmRef.current, { rotate: 12, duration: 0.16, ease: "sine.inOut" }, 2.11)
      .to(frontForearmRef.current, { rotate: 6, duration: 0.16, ease: "sine.inOut" }, 2.27)
      .to(frontForearmRef.current, { rotate: 11, duration: 0.16, ease: "sine.inOut" }, 2.43)
      // the wall leans 1° and holds — resistance wins this round
      .to(wallObjRef.current, { rotate: 1, x: 5, duration: 0.35, ease: "power2.inOut", transformOrigin: "right center" }, 1.95)
      .fromTo(strainRef.current, { opacity: 0 }, { opacity: 0.9, duration: 0.25 }, 1.95)
      .to(state, { value: 58, duration: 0.45, ease: "power1.in", onUpdate: tick }, 1.95)
      .to(state, { value: 66, duration: 0.45, ease: "power1.in", onUpdate: tick }, 2.4)
      .add(() => setStatus("STRAIN"), 2.3);

    /* ── 3.0–3.35 · BREAKTHROUGH ───────────────────────────────────────
       The wall gives. The figure's arms snap toward full extension and
       the body follows through — acceleration transfers from character
       to object. */
    tl.to(torsoRef.current, { rotate: 36, x: 24, duration: 0.3, ease: "power4.out" }, 3.0)
      .to(figureRef.current, { x: 16, duration: 0.3, ease: "power4.out" }, 3.0)
      .to(headRef.current, { rotate: -15, x: 4, duration: 0.28, ease: "power4.out" }, 3.0)
      .to(backArmRef.current, { rotate: -90, duration: 0.28, ease: "power4.out" }, 3.0)
      .to(frontArmRef.current, { rotate: -84, duration: 0.28, ease: "power4.out" }, 3.04)
      .to(backForearmRef.current, { rotate: 0, duration: 0.22, ease: "power3.out" }, 3.02)
      .to(frontForearmRef.current, { rotate: 2, duration: 0.22, ease: "power3.out" }, 3.06)
      .to(backLegRef.current, { rotate: -22, duration: 0.28, ease: "power2.out" }, 3.02)
      .to(frontLegRef.current, { rotate: 24, duration: 0.28, ease: "power2.out" }, 3.02)
      .to(dustRef.current, { opacity: 0.4, duration: 0.3 }, 3.0)
      .to(state, { value: 100, duration: 0.35, ease: "power2.out", onUpdate: tick }, 3.0)
      .add(() => setStatus("BREAKTHROUGH"), 3.3);

    /* ── 3.35–4.3 · THE WALL TRAVELS ───────────────────────────────────
       One object, one movement: the whole wall surface is pushed across
       and off the viewport (150vw — enough to fully clear any width).
       As it travels it uncovers the real page behind it; the character
       exits IN POSE with the wall's edge, carried out by its own push.
       The scene never fades — it is displaced by the thing it moved. */
    tl.to(
      exitRef.current,
      { xPercent: 152, duration: 0.95, ease: "power3.inOut" },
      3.38,
    )
      .to(
        worldRef.current,
        { scale: 1.012, duration: 0.95, ease: "power2.inOut" },
        3.38,
      );

    return () => {
      window.clearTimeout(safety);
      tl.kill();
    };
  }, [prefersReduced, onDone]);

  const ink = "var(--foreground)";
  const inkSoft = "color-mix(in srgb, var(--foreground) 78%, transparent)";

  return (
    <div
      ref={rootRef}
      role="status"
      aria-label="Loading — Aaryan Patel portfolio"
      className="fixed inset-0 z-[90] overflow-hidden bg-background"
    >
      {/* ══ THE WORLD (the actual page shows through once the wall leaves) ══ */}
      <div ref={worldRef} className="absolute inset-0 will-change-transform">
        <div className="grid-lines absolute inset-0 opacity-70" />
      </div>

      {/* ══ THE WALL — one surface, one traveling wipe ══ */}
      <div
        ref={exitRef}
        className="absolute inset-0 will-change-transform"
        style={{ width: "150vw" }}
      >
        <div className="relative h-full w-full bg-[#efece4]">
          <div className="grid-lines absolute inset-0 opacity-60" />

          {/* scene contents live ON the wall and travel with it */}
          <div
            ref={nameRef}
            className="absolute right-[6%] top-1/2 hidden -translate-y-1/2 text-right md:block"
          >
            <p className="text-[13px] font-bold uppercase tracking-[0.34em] text-ink-soft">
              {site.name}
            </p>
            <p className="eyebrow mt-2">{site.positioning}</p>
          </div>

          {/* character + wall object — the push happens here */}
          <div className="absolute left-1/2 top-1/2 w-[min(560px,88vw)] -translate-x-1/2 -translate-y-1/2">
            <svg
              viewBox="0 0 360 240"
              className="h-auto w-full"
              role="img"
              aria-label="An illustrated figure pushing a wall"
            >
              {/* floor */}
              <line x1="14" y1="192" x2="346" y2="192" stroke="color-mix(in srgb, var(--foreground) 16%, transparent)" strokeWidth="1" />

              {/* dust at contact */}
              <g ref={dustRef} opacity={0} aria-hidden="true">
                <line x1="212" y1="92" x2="222" y2="86" stroke={inkSoft} strokeWidth="1.4" strokeLinecap="round" />
                <line x1="214" y1="110" x2="226" y2="110" stroke={inkSoft} strokeWidth="1.4" strokeLinecap="round" />
                <line x1="210" y1="128" x2="220" y2="134" stroke={inkSoft} strokeWidth="1.4" strokeLinecap="round" />
              </g>
              {/* strain arcs — effort made visible under load */}
              <g ref={strainRef} opacity={0} aria-hidden="true">
                <path d="M96 84 a14 14 0 0 1 8 -12" stroke={inkSoft} strokeWidth="1.3" fill="none" strokeLinecap="round" />
                <path d="M90 96 a20 20 0 0 1 10 -17" stroke={inkSoft} strokeWidth="1.1" fill="none" strokeLinecap="round" />
              </g>

              {/* ── THE CHARACTER ── */}
              <g ref={figureRef}>
                <g ref={backLegRef}>
                  <rect x="94" y="144" width="10" height="46" rx="5" fill={inkSoft} />
                  <rect x="86" y="184" width="24" height="7" rx="3.5" fill={inkSoft} />
                </g>
                <g ref={frontLegRef}>
                  <rect x="118" y="144" width="10" height="46" rx="5" fill={ink} />
                  <rect x="112" y="184" width="24" height="7" rx="3.5" fill={ink} />
                </g>

                <g ref={backArmRef} style={{ transformOrigin: "128px 78px" }}>
                  <rect x="122" y="74" width="36" height="9" rx="4.5" fill={inkSoft} />
                  <g ref={backForearmRef} style={{ transformOrigin: "154px 78.5px" }}>
                    <rect x="150" y="74.5" width="32" height="8" rx="4" fill={inkSoft} />
                    <circle cx="184" cy="78.5" r="5" fill={inkSoft} />
                  </g>
                </g>

                <g ref={torsoRef} style={{ transformOrigin: "118px 148px" }}>
                  <rect x="104" y="76" width="30" height="72" rx="14" fill={ink} />
                  <path d="M119 86 L123 86 L122 108 L120.5 116 L119 108 Z" fill="var(--bronze)" />
                </g>

                <g ref={headRef} style={{ transformOrigin: "119px 72px" }}>
                  <circle cx="119" cy="58" r="14" fill={ink} />
                  <rect x="110" y="68" width="18" height="6" rx="3" fill={inkSoft} />
                </g>

                <g ref={frontArmRef} style={{ transformOrigin: "128px 84px" }}>
                  <rect x="122" y="80" width="38" height="9" rx="4.5" fill={ink} />
                  <g ref={frontForearmRef} style={{ transformOrigin: "156px 84.5px" }}>
                    <rect x="152" y="80.5" width="34" height="8" rx="4" fill={ink} />
                    <circle cx="188" cy="84.5" r="5.5" fill={ink} />
                  </g>
                </g>
              </g>

              {/* ── THE WALL OBJECT (the thing being pushed) ── */}
              <g ref={wallObjRef} style={{ transformOrigin: "right center" }}>
                <rect x="208" y="34" width="126" height="158" rx="2" fill="var(--card)" stroke="color-mix(in srgb, var(--foreground) 24%, transparent)" strokeWidth="1.5" />
                <path d="M208 74h126M208 114h126M208 154h126M247 34v40M286 74v40M247 114v40M286 154v38" stroke="color-mix(in srgb, var(--foreground) 10%, transparent)" strokeWidth="1" />
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* progress — a small editorial detail, bottom center */}
      <div className="absolute bottom-8 left-1/2 z-10 w-[min(320px,72vw)] -translate-x-1/2">
        <div className="flex items-end justify-between">
          <span
            ref={statusRef}
            className="text-[10px] font-semibold uppercase tracking-[0.3em] text-ink-muted"
          >
            PREPARE
          </span>
          <div
            ref={counterRef}
            aria-hidden="true"
            className="font-display text-[2rem] italic leading-none text-foreground"
          >
            00
          </div>
        </div>
        <div className="mt-3 h-px w-full bg-ink/10">
          <div
            ref={lineRef}
            className="h-full w-full origin-left bg-primary"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
      </div>
    </div>
  );
}
