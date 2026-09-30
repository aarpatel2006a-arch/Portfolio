import { useLayoutEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { site } from "@/data/personal";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

const pad = (n: number) => String(Math.round(n)).padStart(2, "0");

/**
 * ── SCENE 01 — THE WALL ─────────────────────────────────────────────────────
 *
 * The opening is an illustrated scene, not a spinner: a character in a
 * business silhouette physically PUSHES a wall. Loading progress drives a
 * physical state machine:
 *
 *   REST → PREPARE (lean in) → PUSH (contact, wall resists) →
 *   RESIST (strain, wall yields in small amounts) →
 *   BREAKTHROUGH (wall gives way) → REVEAL (wall becomes the exit wipe)
 *
 * The character is drawn as layered SVG parts (torso, head, arms, legs) —
 * a deliberate editorial illustration in the site palette — and each part
 * is animated on GSAP timelines so the push has weight: preparation, heel
 * dig, arm extension, shoulder compression, and the wall's resistance are
 * all separate movements. Under reduced motion the scene renders as a
 * static composition that simply reveals — content is never trapped.
 *
 * The wall itself is the transition mechanism: at completion it splits and
 * slides apart like doors being pushed open from the inside.
 */

export function Preloader({ onDone }: { onDone: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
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
  const frontLegRef = useRef<SVGGElement>(null);
  const backLegRef = useRef<SVGGElement>(null);
  const dustRef = useRef<SVGGElement>(null);

  // the wall — two leaves that split apart at breakthrough
  const wallLeftRef = useRef<HTMLDivElement>(null);
  const wallRightRef = useRef<HTMLDivElement>(null);
  const wallFaceRef = useRef<HTMLDivElement>(null);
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
    const safety = window.setTimeout(finish, 4200);

    if (prefersReduced) {
      // Static composition, brief hold, release. Content stays visible.
      window.setTimeout(finish, 400);
      return () => {
        window.clearTimeout(safety);
        gsap.killTweensOf(root);
      };
    }

    const state = { value: 0 };
    const setStatus = (label: string) => {
      if (statusRef.current) statusRef.current.textContent = label;
    };

    const tl = gsap.timeline({
      onComplete: () => {
        window.clearTimeout(safety);
        finish();
      },
    });

    /* ── PHASE 1 · REST ────────────────────────────────────────────────
       The figure breathes; the wall stands. */
    tl.fromTo(
      figureRef.current,
      { opacity: 0, x: -26 },
      { opacity: 1, x: 0, duration: 0.5, ease: "power3.out" },
      0,
    )
      .fromTo(
        wallFaceRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.4, ease: "power2.out" },
        0.1,
      )
      .fromTo(
        nameRef.current,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" },
        0.15,
      )
      .to(
        figureRef.current,
        { y: -1.5, duration: 0.7, ease: "sine.inOut", yoyo: true, repeat: 1 },
        0.45,
      )
      // small numeric progress as a secondary editorial detail
      .to(
        state,
        {
          value: 24,
          duration: 0.55,
          ease: "power2.inOut",
          onUpdate: () => {
            if (counterRef.current)
              counterRef.current.textContent = pad(state.value);
            if (lineRef.current)
              lineRef.current.style.transform = `scaleX(${state.value / 100})`;
          },
        },
        0.3,
      )
      .add(() => setStatus("PREPARE"), 0.55);

    /* ── PHASE 2 · PREPARATION ─────────────────────────────────────────
       Weight shifts forward: torso leans, arms rise into position,
       the lead leg braces. */
    tl.to(torsoRef.current, { rotate: 14, y: 4, duration: 0.45, ease: "power2.inOut" }, 0.62)
      .to(headRef.current, { rotate: -6, x: 2, duration: 0.4, ease: "power2.inOut" }, 0.66)
      // arms rotate up from hanging toward the wall
      .to(backArmRef.current, { rotate: -52, duration: 0.45, ease: "power2.inOut" }, 0.64)
      .to(frontArmRef.current, { rotate: -44, duration: 0.45, ease: "power2.inOut" }, 0.68)
      .to(backForearmRef.current, { rotate: 26, duration: 0.4, ease: "power2.inOut" }, 0.72)
      .to(frontForearmRef.current, { rotate: 34, duration: 0.4, ease: "power2.inOut" }, 0.76)
      .to(backLegRef.current, { rotate: -7, duration: 0.4, ease: "power2.inOut" }, 0.7)
      .to(frontLegRef.current, { rotate: 9, duration: 0.4, ease: "power2.inOut" }, 0.7)
      .to(state, { value: 38, duration: 0.4, ease: "power2.inOut",
        onUpdate: () => {
          if (counterRef.current) counterRef.current.textContent = pad(state.value);
          if (lineRef.current) lineRef.current.style.transform = `scaleX(${state.value / 100})`;
        },
      }, 0.85)
      .add(() => setStatus("PUSH"), 1.1);

    /* ── PHASE 3 · PUSH / RESIST ───────────────────────────────────────
       Contact. The wall shudders but barely yields — the figure strains,
       compresses, and pushes harder while progress climbs in strained
       steps. Small dust marks appear at the contact point. */
    tl.to(torsoRef.current, { rotate: 22, x: 8, duration: 0.4, ease: "power3.in" }, 1.15)
      .to(backArmRef.current, { rotate: -68, duration: 0.35, ease: "power3.in" }, 1.15)
      .to(frontArmRef.current, { rotate: -60, duration: 0.35, ease: "power3.in" }, 1.19)
      .to(backForearmRef.current, { rotate: 8, duration: 0.3, ease: "power3.in" }, 1.2)
      .to(frontForearmRef.current, { rotate: 12, duration: 0.3, ease: "power3.in" }, 1.24)
      .to(backLegRef.current, { rotate: -14, duration: 0.35, ease: "power2.inOut" }, 1.2)
      .to(frontLegRef.current, { rotate: 16, duration: 0.35, ease: "power2.inOut" }, 1.2)
      // the wall RESISTS — a shudder, not a slide
      .to(wallFaceRef.current, { x: 3, duration: 0.09, ease: "power1.out" }, 1.3)
      .to(wallFaceRef.current, { x: -1.5, duration: 0.09, ease: "sine.inOut" }, 1.39)
      .to(wallFaceRef.current, { x: 1, duration: 0.09, ease: "sine.inOut" }, 1.48)
      .to(wallFaceRef.current, { x: 0, duration: 0.12, ease: "power2.out" }, 1.57)
      .to(state, { value: 52, duration: 0.35, ease: "power2.in",
        onUpdate: () => {
          if (counterRef.current) counterRef.current.textContent = pad(state.value);
          if (lineRef.current) lineRef.current.style.transform = `scaleX(${state.value / 100})`;
        },
      }, 1.35)
      .fromTo(dustRef.current, { opacity: 0 }, { opacity: 1, duration: 0.25 }, 1.3)
      .add(() => setStatus("RESIST"), 1.75);

    /* ── PHASE 4 · STRAIN (resist loop) ────────────────────────────────
       Push harder: deeper compression, quivering forearms, the wall
       leaning under pressure. Progress inches through the 50s/60s/70s. */
    tl.to(torsoRef.current, { rotate: 26, x: 11, scale: 0.985, duration: 0.3, ease: "power2.in" }, 1.8)
      .to(backArmRef.current, { rotate: -74, duration: 0.25, ease: "power2.in" }, 1.8)
      .to(frontArmRef.current, { rotate: -66, duration: 0.25, ease: "power2.in" }, 1.84)
      .to(backForearmRef.current, { rotate: -4, duration: 0.2, ease: "sine.inOut" }, 2.0)
      .to(backForearmRef.current, { rotate: 2, duration: 0.2, ease: "sine.inOut" }, 2.2)
      .to(backForearmRef.current, { rotate: 4, duration: 0.2, ease: "power2.out" }, 2.4)
      .to(frontForearmRef.current, { rotate: 4, duration: 0.2, ease: "sine.inOut" }, 2.05)
      .to(frontForearmRef.current, { rotate: 10, duration: 0.2, ease: "sine.inOut" }, 2.25)
      .to(frontForearmRef.current, { rotate: 14, duration: 0.2, ease: "power2.out" }, 2.45)
      .to(wallFaceRef.current, { rotate: 0.4, x: 5, duration: 0.4, ease: "power2.inOut", transformOrigin: "right center" }, 2.0)
      .to(state, { value: 68, duration: 0.55, ease: "power1.in",
        onUpdate: () => {
          if (counterRef.current) counterRef.current.textContent = pad(state.value);
          if (lineRef.current) lineRef.current.style.transform = `scaleX(${state.value / 100})`;
        },
      }, 2.0)
      .to(state, { value: 82, duration: 0.5, ease: "power2.in",
        onUpdate: () => {
          if (counterRef.current) counterRef.current.textContent = pad(state.value);
          if (lineRef.current) lineRef.current.style.transform = `scaleX(${state.value / 100})`;
        },
      }, 2.55)
      .add(() => setStatus("BREAKTHROUGH"), 3.05);

    /* ── PHASE 5 · BREAKTHROUGH ────────────────────────────────────────
       The wall gives. The figure's arms snap toward full extension, the
       body follows through, and the wall leaves split apart as the exit
       wipe — revealing the site underneath. */
    tl.to(torsoRef.current, { rotate: 34, x: 18, y: 2, duration: 0.35, ease: "power4.out" }, 3.1)
      .to(headRef.current, { rotate: -14, x: 4, duration: 0.3, ease: "power4.out" }, 3.1)
      .to(backArmRef.current, { rotate: -88, duration: 0.3, ease: "power4.out" }, 3.1)
      .to(frontArmRef.current, { rotate: -82, duration: 0.3, ease: "power4.out" }, 3.14)
      .to(backForearmRef.current, { rotate: 0, duration: 0.25, ease: "power3.out" }, 3.12)
      .to(frontForearmRef.current, { rotate: 2, duration: 0.25, ease: "power3.out" }, 3.16)
      .to(backLegRef.current, { rotate: -20, duration: 0.3, ease: "power2.out" }, 3.12)
      .to(frontLegRef.current, { rotate: 22, duration: 0.3, ease: "power2.out" }, 3.12)
      .to(state, { value: 100, duration: 0.4, ease: "power3.out",
        onUpdate: () => {
          if (counterRef.current) counterRef.current.textContent = pad(state.value);
          if (lineRef.current) lineRef.current.style.transform = `scaleX(${state.value / 100})`;
        },
      }, 3.1)
      // the scene lifts slightly as the wall opens
      .to(sceneRef.current, { scale: 0.985, opacity: 0.9, duration: 0.5, ease: "power2.inOut" }, 3.2)
      // THE WALL BECOMES THE TRANSITION: two leaves part like doors pushed open
      .to(wallLeftRef.current, { xPercent: -100, duration: 0.85, ease: "power4.inOut" }, 3.55)
      .to(wallRightRef.current, { xPercent: 100, duration: 0.85, ease: "power4.inOut" }, 3.55)
      .to(
        [sceneRef.current, counterRef.current, statusRef.current, lineRef.current?.parentElement, nameRef.current],
        { opacity: 0, duration: 0.35, ease: "power2.in" },
        3.55,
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
      {/* ── The wall — the loader AND the exit transition ── */}
      <div className="absolute inset-0">
        <div
          ref={wallLeftRef}
          className="absolute inset-y-0 left-0 w-1/2 will-change-transform"
        >
          <div className="h-full w-full bg-[#efece4]" />
        </div>
        <div
          ref={wallRightRef}
          className="absolute inset-y-0 right-0 w-1/2 will-change-transform"
        >
          <div className="h-full w-full bg-[#efece4]" />
        </div>
      </div>

      {/* Wall face — sits over the leaves, carries the scene while closed */}
      <div ref={wallFaceRef} className="absolute inset-0 will-change-transform">
        {/* restrained editorial grid, quiet during loading */}
        <div className="grid-lines absolute inset-0 opacity-60" />

        {/* ── THE SCENE: character pushes the wall ── */}
        <div
          ref={sceneRef}
          className="absolute inset-x-0 top-[16%] mx-auto flex w-full max-w-[520px] justify-center px-6"
        >
          <svg
            viewBox="0 0 360 240"
            className="h-auto w-full max-w-[420px]"
            role="img"
            aria-label="An illustrated figure pushing a wall"
          >
            {/* floor line */}
            <line x1="18" y1="192" x2="342" y2="192" stroke="color-mix(in srgb, var(--foreground) 18%, transparent)" strokeWidth="1" />

            {/* dust / strain marks at the contact point */}
            <g ref={dustRef} opacity={0} aria-hidden="true">
              <line x1="252" y1="96" x2="262" y2="90" stroke={inkSoft} strokeWidth="1.4" strokeLinecap="round" />
              <line x1="254" y1="112" x2="266" y2="112" stroke={inkSoft} strokeWidth="1.4" strokeLinecap="round" />
              <line x1="250" y1="128" x2="260" y2="134" stroke={inkSoft} strokeWidth="1.4" strokeLinecap="round" />
            </g>

            {/* ── THE CHARACTER (right-facing, pushing right) ── */}
            <g ref={figureRef}>
              {/* back leg */}
              <g ref={backLegRef}>
                <rect x="96" y="144" width="10" height="46" rx="5" fill={inkSoft} />
                <rect x="88" y="184" width="24" height="7" rx="3.5" fill={inkSoft} />
              </g>
              {/* front leg */}
              <g ref={frontLegRef}>
                <rect x="118" y="144" width="10" height="46" rx="5" fill={ink} />
                <rect x="112" y="184" width="24" height="7" rx="3.5" fill={ink} />
              </g>

              {/* back arm — attaches at the shoulder, rotates around it */}
              <g ref={backArmRef} style={{ transformOrigin: "128px 78px" }}>
                <rect x="122" y="74" width="36" height="9" rx="4.5" fill={inkSoft} />
                <g ref={backForearmRef} style={{ transformOrigin: "154px 78.5px" }}>
                  <rect x="150" y="74.5" width="32" height="8" rx="4" fill={inkSoft} />
                  <circle cx="184" cy="78.5" r="5" fill={inkSoft} />
                </g>
              </g>

              {/* torso — pivots at the hip */}
              <g ref={torsoRef} style={{ transformOrigin: "118px 148px" }}>
                <rect x="104" y="76" width="30" height="72" rx="14" fill={ink} />
                {/* tie — the single bronze accent, the professional tell */}
                <path d="M119 86 L123 86 L122 108 L120.5 116 L119 108 Z" fill="var(--bronze)" />
              </g>

              {/* head — nods with effort */}
              <g ref={headRef} style={{ transformOrigin: "119px 72px" }}>
                <circle cx="119" cy="58" r="14" fill={ink} />
                {/* collar */}
                <rect x="110" y="68" width="18" height="6" rx="3" fill={inkSoft} />
              </g>

              {/* front arm */}
              <g ref={frontArmRef} style={{ transformOrigin: "128px 84px" }}>
                <rect x="122" y="80" width="38" height="9" rx="4.5" fill={ink} />
                <g ref={frontForearmRef} style={{ transformOrigin: "156px 84.5px" }}>
                  <rect x="152" y="80.5" width="34" height="8" rx="4" fill={ink} />
                  <circle cx="188" cy="84.5" r="5.5" fill={ink} />
                </g>
              </g>
            </g>

            {/* ── THE WALL (inside the scene, visual target of the push) ── */}
            <g aria-hidden="true">
              <rect x="216" y="34" width="118" height="158" rx="2" fill="var(--card)" stroke="color-mix(in srgb, var(--foreground) 22%, transparent)" strokeWidth="1.5" />
              {/* block courses — the wall reads as built resistance */}
              <path d="M216 74h118M216 114h118M216 154h118M254 34v40M292 74v40M254 114v40M292 154v38" stroke="color-mix(in srgb, var(--foreground) 10%, transparent)" strokeWidth="1" />
            </g>
          </svg>
        </div>

        {/* identity — small while the wall stands */}
        <div
          ref={nameRef}
          className="absolute bottom-[26%] left-1/2 -translate-x-1/2 text-center"
        >
          <p className="text-[13px] font-bold uppercase tracking-[0.34em] text-ink-soft">
            {site.name}
          </p>
          <p className="eyebrow mt-2">{site.positioning}</p>
        </div>

        {/* secondary progress detail — small, bottom of the wall face */}
        <div className="absolute bottom-10 left-1/2 w-[min(320px,72vw)] -translate-x-1/2">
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
    </div>
  );
}
