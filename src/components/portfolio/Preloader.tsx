import { useLayoutEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { site } from "@/data/personal";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

const pad = (n: number) => String(Math.round(n)).padStart(2, "0");

/** The figure is DRAWN in contact pose (palms on the wall). The stance it
 *  starts the scene in — before any force is applied — is this. */
const REST = {
  torso: -8,
  head: 6,
  backArm: 88,
  backForearm: -84,
  frontArm: 86,
  frontForearm: -80,
  backLeg: -4,
  frontLeg: 5,
};

/**
 * ── SCENE 01 — THE WALL ─────────────────────────────────────────────────────
 *
 * The opening is one continuous physical scene, authored in eight bands
 * (the progress counter reads them out as percentages):
 *
 *   00–15  the room and the wall are already standing — the only entrance
 *          movement is the figure's weight settling onto the floor
 *   15–30  PREPARE — the figure leans in and lifts both hands toward the wall
 *   30–45  CONTACT — palms meet the pier face; the wall gives ~2 units
 *   45–60  PUSH vs RESIST — the body compresses and extends, the wall leans
 *          less than 1° and holds; character always leads the wall
 *   60–72  YIELD / BREAKTHROUGH — the wall lurches, the hands come off
 *   72–85  THE WALL TRAVELS — one 150vw surface slides off the viewport and
 *          whatever it stops covering is the real page (the reveal is a
 *          displacement, never a fade)
 *   85–94  RELEASE — the figure lets go, straightens and walks out of frame
 *   94–100 SETTLE — the room settles, then onDone hands to the hero, where
 *          the existing name assembly begins
 *
 * The wall is a single object seen from inside a room: a coursed back plane,
 * a protruding pier with a jamb edge, a cap band, a cast shadow and a floor
 * line. The figure stands on the floor with both palms flat on the pier
 * face — the pushing direction is the direction the wall leaves.
 *
 * Under reduced motion the same composition renders statically and releases
 * quickly. Hard safety cap regardless.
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

  // the wall object (inside the traveling scene) and the wall surface itself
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
    const safety = window.setTimeout(finish, 9200);

    // The ready stance, applied before anything else so the very first
    // painted frame already reads as a person standing in front of a wall.
    gsap.set(torsoRef.current, { rotate: REST.torso });
    gsap.set(headRef.current, { rotate: REST.head });
    gsap.set(backArmRef.current, { rotate: REST.backArm });
    gsap.set(backForearmRef.current, { rotate: REST.backForearm });
    gsap.set(frontArmRef.current, { rotate: REST.frontArm });
    gsap.set(frontForearmRef.current, { rotate: REST.frontForearm });
    gsap.set(backLegRef.current, { rotate: REST.backLeg });
    gsap.set(frontLegRef.current, { rotate: REST.frontLeg });

    if (prefersReduced) {
      // The same composition, static, brief hold, release.
      window.setTimeout(finish, 500);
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

    /* Every band below tweens the parts to an ABSOLUTE pose value, so the
       rest stance is a real starting pose rather than an implied one. */
    const apply = (
      pose: {
        torso?: number;
        torsoX?: number;
        torsoY?: number;
        scale?: number;
        head?: number;
        backArm?: number;
        backForearm?: number;
        frontArm?: number;
        frontForearm?: number;
        backLeg?: number;
        frontLeg?: number;
        figX?: number;
      },
      duration: number,
      ease: string,
      at: number,
    ) => {
      if (pose.torso !== undefined)
        tl.to(torsoRef.current, { rotate: pose.torso, duration, ease }, at);
      if (pose.torsoX !== undefined)
        tl.to(torsoRef.current, { x: pose.torsoX, duration, ease }, at);
      if (pose.torsoY !== undefined)
        tl.to(torsoRef.current, { y: pose.torsoY, duration, ease }, at);
      if (pose.scale !== undefined)
        tl.to(torsoRef.current, { scale: pose.scale, duration, ease }, at);
      if (pose.head !== undefined)
        tl.to(headRef.current, { rotate: pose.head, duration, ease }, at);
      if (pose.backArm !== undefined)
        tl.to(backArmRef.current, { rotate: pose.backArm, duration, ease }, at);
      if (pose.backForearm !== undefined)
        tl.to(
          backForearmRef.current,
          { rotate: pose.backForearm, duration, ease },
          at,
        );
      if (pose.frontArm !== undefined)
        tl.to(
          frontArmRef.current,
          { rotate: pose.frontArm, duration, ease },
          at,
        );
      if (pose.frontForearm !== undefined)
        tl.to(
          frontForearmRef.current,
          { rotate: pose.frontForearm, duration, ease },
          at,
        );
      if (pose.backLeg !== undefined)
        tl.to(backLegRef.current, { rotate: pose.backLeg, duration, ease }, at);
      if (pose.frontLeg !== undefined)
        tl.to(frontLegRef.current, { rotate: pose.frontLeg, duration, ease }, at);
      if (pose.figX !== undefined)
        tl.to(figureRef.current, { x: pose.figX, duration, ease }, at);
      return tl;
    };

    const tl = gsap.timeline({
      defaults: { ease: "power2.inOut" },
      onComplete: () => {
        window.clearTimeout(safety);
        finish();
      },
    });

    /* ── 00–15% · THE ROOM IS ALREADY THERE ───────────────────────────────
       Floor, wall, pier, figure in a ready stance — nothing assembles out
       of nothing. The only entrance movement is weight arriving. */
    tl.fromTo(figureRef.current, { y: -9 }, { y: 0, duration: 0.55, ease: "power3.out" }, 0)
      .to(figureRef.current, { y: -2.5, duration: 0.62, ease: "sine.inOut", yoyo: true, repeat: 1 }, 0.52)
      .to(state, { value: 15, duration: 1.0, ease: "power1.inOut", onUpdate: tick }, 0);

    /* ── 15–30% · PREPARE ────────────────────────────────────────────────
       The figure leans toward the wall and raises both hands into contact
       position. Legs stagger into a braced stance. The wall does not move:
       nothing has been applied yet. */
    apply(
      {
        torso: -5,
        torsoX: 3,
        head: 4,
        backArm: 46,
        backForearm: -52,
        frontArm: 50,
        frontForearm: -56,
        backLeg: -8,
        frontLeg: 9,
        figX: 3,
      },
      1.0,
      "power2.inOut",
      1.35,
    )
      .to(state, { value: 30, duration: 0.9, ease: "power1.inOut", onUpdate: tick }, 1.45)
      .add(() => setStatus("CONTACT"), 2.42);

    /* ── 30–45% · CONTACT ────────────────────────────────────────────────
       Palms meet the pier face. The figure drives forward and the wall
       yields almost nothing — 1.6 units and a shudder, well after the body
       has already moved. That difference IS the resistance. */
    apply(
      {
        torso: 3,
        torsoX: 7,
        torsoY: 1,
        head: 1,
        backArm: 3,
        backForearm: -12,
        frontArm: 8,
        frontForearm: -16,
        backLeg: -11,
        frontLeg: 12,
        figX: 8,
      },
      0.95,
      "power2.inOut",
      2.62,
    )
      // the wall: barely moves
      .to(wallObjRef.current, { x: 1.6, duration: 0.2, ease: "power2.out" }, 2.95)
      .to(wallObjRef.current, { x: -0.4, duration: 0.12, ease: "sine.inOut" }, 3.15)
      .to(wallObjRef.current, { x: 0.8, duration: 0.12, ease: "sine.inOut" }, 3.28)
      .fromTo(dustRef.current, { opacity: 0 }, { opacity: 0.6, duration: 0.25 }, 2.95)
      .to(state, { value: 45, duration: 0.7, ease: "power1.inOut", onUpdate: tick }, 2.9)
      .add(() => setStatus("PUSH"), 3.3);

    /* ── 45–60% · PUSH vs RESIST ─────────────────────────────────────────
       Maximum effort against immovable mass: the torso leans and drops, the
       body compresses, the forearms quiver under load, the knees bend
       deeper. The wall leans 0.8° and holds. Progress inches. */
    apply(
      {
        torso: 9,
        torsoX: 11,
        torsoY: 5,
        scale: 0.985,
        head: -4,
        backArm: 6,
        frontArm: 12,
        backLeg: -15,
        frontLeg: 16,
        figX: 12,
      },
      0.6,
      "power2.in",
      3.95,
    )
      // the load shows up as a shiver through the forearms
      .to(backForearmRef.current, { rotate: -3, duration: 0.2, ease: "sine.inOut" }, 4.1)
      .to(backForearmRef.current, { rotate: -8, duration: 0.2, ease: "sine.inOut" }, 4.3)
      .to(backForearmRef.current, { rotate: -4, duration: 0.2, ease: "sine.inOut" }, 4.5)
      .to(frontForearmRef.current, { rotate: -2, duration: 0.2, ease: "sine.inOut" }, 4.16)
      .to(frontForearmRef.current, { rotate: -9, duration: 0.2, ease: "sine.inOut" }, 4.36)
      .to(frontForearmRef.current, { rotate: -5, duration: 0.2, ease: "sine.inOut" }, 4.56)
      // the wall leans less than a degree — resistance wins this round
      .to(
        wallObjRef.current,
        { rotate: 0.8, x: 3.4, duration: 0.5, ease: "power2.inOut" },
        4.15,
      )
      .fromTo(strainRef.current, { opacity: 0 }, { opacity: 0.9, duration: 0.3 }, 4.15)
      .to(state, { value: 60, duration: 0.6, ease: "power1.in", onUpdate: tick }, 4.1)
      .add(() => setStatus("RESIST"), 4.45);

    /* ── 60–72% · YIELD / BREAKTHROUGH ───────────────────────────────────
       The wall gives: 3.4 units of give becomes a real lurch, the body
       follows through, the arms snap open and the hands come off the face.
       Acceleration transfers from the character to the object. */
    apply(
      {
        torso: 16,
        torsoX: 16,
        torsoY: 2,
        scale: 1,
        head: -10,
        backArm: -20,
        backForearm: -6,
        frontArm: -14,
        frontForearm: -8,
        backLeg: -19,
        frontLeg: 20,
        figX: 22,
      },
      0.4,
      "power3.out",
      5.72,
    )
      // the wall lurches
      .to(
        wallObjRef.current,
        { rotate: 2.2, x: 9, duration: 0.35, ease: "power2.out" },
        5.5,
      )
      .to(dustRef.current, { opacity: 0.9, duration: 0.3 }, 5.5)
      .add(() => setStatus("YIELD"), 5.5)
      .to(state, { value: 72, duration: 0.35, ease: "power2.out", onUpdate: tick }, 5.6)
      .add(() => setStatus("OPEN"), 6.05);

    /* ── 72–85% · THE WALL TRAVELS ───────────────────────────────────────
       One object, one movement: the whole wall surface is pushed across and
       off the viewport (150vw wide, translated 72% of its own width = 108vw,
       enough to clear any screen). As it travels it uncovers the real page
       behind it. Nothing fades — the scene is displaced by the thing it
       moved. */
    tl.to(exitRef.current, { xPercent: 72, duration: 1.12, ease: "power2.inOut" }, 6.19)
      .to(worldRef.current, { scale: 1.006, duration: 1.12, ease: "power2.inOut" }, 6.19)
      .to(wallObjRef.current, { rotate: 0, duration: 1.12, ease: "power2.inOut" }, 6.19)
      .to(dustRef.current, { opacity: 0.45, duration: 0.5 }, 6.2)
      .to(strainRef.current, { opacity: 0, duration: 0.4 }, 6.25)
      // the figure decelerates out of its follow-through
      .to(figureRef.current, { x: 30, duration: 0.9, ease: "power2.out" }, 6.3)
      .to(torsoRef.current, { rotate: 12, x: 22, duration: 0.9, ease: "power2.out" }, 6.3)
      .to(state, { value: 85, duration: 0.5, ease: "power1.inOut", onUpdate: tick }, 6.5)
      .add(() => setStatus("RELEASE"), 7.28);

    /* ── 85–94% · RELEASE / EXIT ─────────────────────────────────────────
       The action is completed, not cut: the arms come down off the wall,
       the figure straightens, steps forward and walks down out of the frame
       past the viewer. It travels the whole way — no display change, no
       cut-out. */
    apply(
      {
        torso: -4,
        torsoX: 4,
        torsoY: 0,
        scale: 1,
        head: 4,
        backArm: 70,
        backForearm: -70,
        frontArm: 68,
        frontForearm: -66,
        backLeg: -6,
        frontLeg: 8,
      },
      0.4,
      "power2.out",
      7.35,
    );
    tl.to(figureRef.current, { x: 12, duration: 0.42, ease: "power2.out" }, 7.32)
      .to(
        figureRef.current,
        { x: 24, y: 620, scale: 1.12, opacity: 0, duration: 0.6, ease: "power1.in" },
        7.45,
      )
      .to(state, { value: 100, duration: 0.4, ease: "power2.out", onUpdate: tick }, 7.6);

    /* ── 94–100% · SETTLE ────────────────────────────────────────────────
       The room comes to rest, then the scene hands over to the hero, where
       the existing name assembly begins. */
    tl.to(worldRef.current, { scale: 1, duration: 0.5, ease: "power2.inOut" }, 8.08)
      .add(() => setStatus("ENTER"), 8.1)
      .set(state, { value: 100 }, 8.58);

    return () => {
      window.clearTimeout(safety);
      tl.kill();
    };
  }, [prefersReduced, onDone]);

  const ink = "var(--foreground)";
  const inkSoft = "color-mix(in srgb, var(--foreground) 74%, transparent)";
  const line = "color-mix(in srgb, var(--foreground) 14%, transparent)";
  const lineSoft = "color-mix(in srgb, var(--foreground) 7%, transparent)";

  // horizontal courses of the wall (shared by the back plane and the pier)
  const courses = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => 108 + i * 44);

  return (
    <div
      ref={rootRef}
      role="status"
      aria-label="Loading — Aaryan Patel portfolio"
      className="fixed inset-0 z-[90] overflow-hidden bg-background"
    >
      {/* ══ THE WORLD (the actual page shows through once the wall leaves) ══ */}
      <div ref={worldRef} className="absolute inset-0 origin-center will-change-transform">
        <div className="grid-lines absolute inset-0 opacity-70" />
      </div>

      {/* ══ THE WALL — one surface, one traveling wipe ══ */}
      <div
        ref={exitRef}
        className="absolute inset-0 h-full will-change-transform"
        style={{ width: "150vw" }}
      >
        <div className="relative h-full w-full bg-secondary">
          <div className="grid-lines absolute inset-0 opacity-60" />

          {/* editorial label on the wall face */}
          <div
            ref={nameRef}
            className="absolute left-[7%] top-[8%] hidden md:block"
          >
            <p className="text-[13px] font-bold uppercase tracking-[0.34em] text-ink-soft">
              {site.name}
            </p>
            <p className="eyebrow mt-2">{site.positioning}</p>
          </div>

          {/* the room + the wall itself (aligned with the figure layer) */}
          <div className="absolute left-1/3 top-1/2 w-[170vw] -translate-x-1/2 -translate-y-1/2 md:w-[min(1000px,92vw)]">
            <svg
              viewBox="0 0 1000 620"
              className="h-auto w-full"
              role="img"
              aria-label="An illustrated figure pushing a heavy stone wall"
            >
              <defs>
                <linearGradient id="ap-cast" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor={ink} stopOpacity="0" />
                  <stop offset="1" stopColor={ink} stopOpacity="0.16" />
                </linearGradient>
                <linearGradient id="ap-ground" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor={ink} stopOpacity="0.07" />
                  <stop offset="1" stopColor={ink} stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* floor */}
              <rect x="-100" y="520" width="1200" height="100" fill="url(#ap-ground)" />
              <line x1="-20" y1="520" x2="1020" y2="520" stroke={line} strokeWidth="1.5" />

              {/* dust at the contact points — the seam and the base */}
              <g ref={dustRef} opacity={0} className="hidden sm:block" aria-hidden="true">
                <line x1="504" y1="252" x2="524" y2="246" stroke={inkSoft} strokeWidth="1.6" strokeLinecap="round" />
                <line x1="508" y1="286" x2="528" y2="288" stroke={inkSoft} strokeWidth="1.6" strokeLinecap="round" />
                <line x1="502" y1="320" x2="522" y2="328" stroke={inkSoft} strokeWidth="1.6" strokeLinecap="round" />
                <line x1="500" y1="506" x2="520" y2="500" stroke={inkSoft} strokeWidth="1.6" strokeLinecap="round" />
                <line x1="540" y1="510" x2="560" y2="504" stroke={inkSoft} strokeWidth="1.6" strokeLinecap="round" />
              </g>

              {/* strain arcs — effort made visible behind the figure */}
              <g ref={strainRef} opacity={0} className="hidden sm:block" aria-hidden="true">
                <path d="M262 226 a30 30 0 0 1 12 -26" stroke={inkSoft} strokeWidth="1.4" fill="none" strokeLinecap="round" />
                <path d="M248 262 a42 42 0 0 1 16 -36" stroke={inkSoft} strokeWidth="1.2" fill="none" strokeLinecap="round" />
                <path d="M240 302 a54 54 0 0 1 20 -47" stroke={inkSoft} strokeWidth="1" fill="none" strokeLinecap="round" />
              </g>

              {/* ══ THE WALL — a back plane and a protruding pier ══ */}
              <g ref={wallObjRef} style={{ transformOrigin: "548px 520px" }}>
                {/* back plane (left of the pier) — reads as the wall behind */}
                <rect
                  x="-140"
                  y="64"
                  width="688"
                  height="456"
                  fill="color-mix(in srgb, var(--foreground) 6%, var(--card))"
                />
                {/* the pier: the mass actually being pushed */}
                <rect x="548" y="64" width="640" height="456" fill="var(--card)" />
                {/* cap band — the wall has thickness */}
                <rect
                  x="-140"
                  y="40"
                  width="1328"
                  height="24"
                  fill="color-mix(in srgb, var(--foreground) 11%, var(--card))"
                />
                <line x1="-140" y1="40" x2="1188" y2="40" stroke={ink} strokeOpacity="0.24" strokeWidth="1.5" />
                <line x1="-140" y1="64" x2="1188" y2="64" stroke={ink} strokeOpacity="0.14" strokeWidth="1" />
                {/* base course */}
                <rect
                  x="-140"
                  y="466"
                  width="1328"
                  height="54"
                  fill="color-mix(in srgb, var(--foreground) 5%, transparent)"
                />
                <line x1="-140" y1="466" x2="1188" y2="466" stroke={ink} strokeOpacity="0.12" strokeWidth="1" />

                {/* coursing — full width, then restated on the pier */}
                <g stroke={lineSoft} strokeWidth="1">
                  {courses.map((y) => (
                    <line key={`c${y}`} x1="-140" y1={y} x2="1188" y2={y} />
                  ))}
                  {courses.map((y, i) => (
                    <line
                      key={`v${y}`}
                      x1={80 + (i % 2) * 86}
                      y1={y}
                      x2={80 + (i % 2) * 86}
                      y2={y + 44}
                    />
                  ))}
                </g>
                <g
                  stroke="color-mix(in srgb, var(--foreground) 11%, transparent)"
                  strokeWidth="1"
                >
                  {courses.map((y, i) => (
                    <g key={`p${y}`}>
                      <line x1="548" y1={y} x2="1188" y2={y} />
                      <line
                        x1={660 + (i % 2) * 96}
                        y1={y}
                        x2={660 + (i % 2) * 96}
                        y2={y + 44}
                      />
                    </g>
                  ))}
                </g>

                {/* the jamb — the pier's leading edge, the contact plane */}
                <rect
                  x="534"
                  y="40"
                  width="14"
                  height="480"
                  fill="color-mix(in srgb, var(--foreground) 17%, var(--card))"
                />
                <line x1="534" y1="40" x2="534" y2="520" stroke={ink} strokeOpacity="0.3" strokeWidth="1.5" />
                {/* cast shadow of the pier onto the back plane */}
                <rect x="452" y="40" width="82" height="480" fill="url(#ap-cast)" />
                {/* contact shadow where the pier meets the floor */}
                <ellipse cx="500" cy="520" rx="66" ry="8" fill={ink} fillOpacity="0.08" />

                {/* a single bronze marker — the accent stays restrained */}
                <rect x="606" y="150" width="3" height="96" fill="var(--bronze)" fillOpacity="0.55" />
                <rect x="606" y="258" width="26" height="3" fill="var(--bronze)" fillOpacity="0.4" />
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* ══ THE FIGURE — in front of the wall, palms on the pier face ══ */}
      <div className="absolute left-1/2 top-1/2 w-[170vw] -translate-x-1/2 -translate-y-1/2 md:w-[min(1000px,92vw)]">
        <svg
          viewBox="0 0 1000 620"
          className="h-auto w-full overflow-visible"
          role="img"
          aria-label="A person with both hands pressed against a heavy wall"
        >
          <g ref={figureRef}>
            {/* far leg — braced behind */}
            <g ref={backLegRef} style={{ transformOrigin: "300px 344px" }}>
              <path
                d="M300 344 L266 430 L282 506"
                stroke={inkSoft}
                strokeWidth="30"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <rect x="246" y="500" width="96" height="20" rx="10" fill={inkSoft} />
            </g>

            {/* near leg — driving into the floor */}
            <g ref={frontLegRef} style={{ transformOrigin: "318px 344px" }}>
              <path
                d="M318 344 L370 428 L344 504"
                stroke={ink}
                strokeWidth="33"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <rect x="304" y="498" width="106" height="22" rx="11" fill={ink} />
              <rect x="322" y="506" width="70" height="3" fill="var(--bronze)" fillOpacity="0.5" />
            </g>

            {/* far arm */}
            <g ref={backArmRef} style={{ transformOrigin: "404px 234px" }}>
              <path
                d="M404 234 L470 262"
                stroke={inkSoft}
                strokeWidth="26"
                fill="none"
                strokeLinecap="round"
              />
              <g ref={backForearmRef} style={{ transformOrigin: "470px 262px" }}>
                <path
                  d="M470 262 L548 268"
                  stroke={inkSoft}
                  strokeWidth="22"
                  fill="none"
                  strokeLinecap="round"
                />
                <rect x="536" y="252" width="38" height="28" rx="14" fill={inkSoft} />
              </g>
            </g>

            {/* torso — the lean is the effort */}
            <g ref={torsoRef} style={{ transformOrigin: "312px 340px" }}>
              <path
                d="M296 338 C 300 300 312 268 332 240 C 352 214 384 196 420 196 C 444 196 460 208 462 226 C 464 250 448 282 428 308 C 410 332 386 350 362 356 C 340 362 312 360 296 338 Z"
                fill={ink}
              />
              <path
                d="M404 208 C 418 200 434 199 446 205"
                stroke="var(--bronze)"
                strokeWidth="4"
                fill="none"
                strokeLinecap="round"
                strokeOpacity="0.65"
              />
            </g>

            {/* head + neck */}
            <g ref={headRef} style={{ transformOrigin: "424px 208px" }}>
              <rect x="410" y="180" width="24" height="34" rx="11" fill={ink} />
              <circle cx="436" cy="152" r="32" fill={ink} />
              <path d="M466 146 L482 155 L466 164 Z" fill={ink} />
              <path
                d="M410 132 A 32 32 0 0 1 452 126"
                stroke="var(--bronze)"
                strokeWidth="4"
                fill="none"
                strokeLinecap="round"
                strokeOpacity="0.6"
              />
            </g>

            {/* near arm — the pushing arm */}
            <g ref={frontArmRef} style={{ transformOrigin: "424px 248px" }}>
              <path
                d="M424 248 L488 288"
                stroke={ink}
                strokeWidth="29"
                fill="none"
                strokeLinecap="round"
              />
              <g ref={frontForearmRef} style={{ transformOrigin: "488px 288px" }}>
                <path
                  d="M488 288 L556 296"
                  stroke={ink}
                  strokeWidth="24"
                  fill="none"
                  strokeLinecap="round"
                />
                <rect x="544" y="280" width="42" height="30" rx="15" fill={ink} />
              </g>
            </g>
          </g>
        </svg>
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
