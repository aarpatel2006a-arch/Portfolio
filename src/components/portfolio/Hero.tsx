import { ArrowDown, ArrowUpRight, FileDown, Linkedin, Mail } from "lucide-react";
import { useEffect, useLayoutEffect, useRef } from "react";
import { contact, heroSummary, site } from "@/data/personal";
import { gsap } from "@/lib/gsap";
import { SCRUB_FLOW, SCRUB_HEAVY } from "@/lib/motion";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { scrollToSection } from "@/lib/scroll";
import { Magnetic } from "./Magnetic";
import { Portrait } from "./Portrait";

/** The four disciplines — the hero's typographic spine. */
const disciplines = [
  { index: "01", label: "Business Analyst" },
  { index: "02", label: "Banking & Finance" },
  { index: "03", label: "Strategy" },
  { index: "04", label: "Operations" },
] as const;

const clamp01 = (value: number) => (value < 0 ? 0 : value > 1 ? 1 : value);

export function Hero({ ready }: { ready: boolean }) {
  const prefersReduced = usePrefersReducedMotion();
  // Phase 2 will drive the hero from its data-hero-part hooks; this effect
  // only marks the hero as hydrated for external observers.
  useEffect(() => {
    document.documentElement.dataset.heroReady = ready ? "true" : "false";
    return () => {
      delete document.documentElement.dataset.heroReady;
    };
  }, [ready]);
  const rootRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef<HTMLUListElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const statementRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const portraitMaskRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const eyebrowRef = useRef<HTMLParagraphElement>(null);
  const wallRef = useRef<HTMLDivElement>(null);

  // ── THE OPENING — ONE CONTINUOUS TIMELINE ────────────────────────────────
  // The preloader is the push: a person braced against a heavy wall, the wall
  // resisting, then moving. This timeline is what the push costs the page. The
  // wall keeps travelling across the frame, and the portfolio is revealed
  // BEHIND it — nothing fades up on its own, every element becomes visible
  // because the wall moved past it. Authored in seven bands:
  //
  //   00–15  ENVIRONMENT  the page grid draws itself, the wall crosses in
  //   15–30  PREPARE      the wall reaches the name, the opening reaches the
  //                      left column, the type is still in its masks
  //   30–45  CONTACT      the wall resists — 4vw of travel in half a second
  //   45–60  PUSH         the wall leans, the column takes the strain
  //   60–75  BREAKTHROUGH the wall gives way and AARYAN PATEL comes out of
  //                      the opening behind it
  //   75–90  REVEAL       the wall crosses the portrait column and uncovers it
  //   90–100 SETTLE       the room comes to rest — a whisper of overshoot
  //
  // ONE timeline, TWO continuous drivers, no second animation:
  //   • it plays itself on load, so the opening is never missed, and
  //   • it is scrubbed by the hero's own scroll range, so scrolling back up
  //     replays the same opening in reverse — the wall comes back, the opening
  //     closes, the name returns to its mask. No `once`, no toggleActions, no
  //     separate reverse: the timeline's playhead is simply driven both ways.
  // The effective playhead is the SMALLER of the two, so the entrance can
  // never be ahead of the reader and never jumps.
  //
  // Under reduced motion the wall is never rendered and every element keeps
  // its natural, fully visible CSS state.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (!ready || prefersReduced) return;

    const T = 3.6;
    /** Band boundary — the timeline is authored in the same seven bands. */
    const band = (n: number) => (T * n) / 7;

    const fragmentsFor = (word: string) =>
      Array.from(
        root.querySelectorAll<HTMLElement>(
          `[data-name-word='${word}'] [data-name-fragment]`,
        ),
      );
    const aaryan = fragmentsFor("Aaryan");
    const patel = fragmentsFor("Patel");
    const frameLines = Array.from(
      root.querySelectorAll<HTMLElement>("[data-hero-frame] > span"),
    );
    const eyebrowRule = eyebrowRef.current?.querySelector<HTMLElement>("span");
    const disciplines = Array.from(indexRef.current?.children ?? []);
    const wall = wallRef.current;

    // The wall's leading edge, expressed as its left edge in viewport widths.
    // 28vw is its own width, so it starts offscreen and exits offscreen.
    const wallAt = (leftVw: number) => ((leftVw + 28) / 28) * 100;
    // …and the opening it leaves behind it. The composition is revealed by
    // ONE clip on the same container that tracks the wall's leading edge, so
    // nothing can ever be seen before the wall uncovers it — the causal chain
    // is structural, not hand-timed. The clip is expressed in the container's
    // own percentages, which can only ever lag the wall's edge, never lead it.
    const revealAt = (leftVw: number) =>
      `inset(0 ${Math.max(0, Math.round((100 - leftVw) * 100) / 100)}% 0 0)`;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true });
      /** Moves the wall and the opening it leaves in one step. */
      const wallTo = (
        leftVw: number,
        duration: number,
        ease: string,
        at: number,
      ) => {
        if (wall) tl.to(wall, { xPercent: wallAt(leftVw), duration, ease }, at);
        tl.to(
          contentRef.current,
          { clipPath: revealAt(leftVw), duration, ease },
          at,
        );
      };

      /* ── 00–15 · ENVIRONMENT ESTABLISH ────────────────────────────────
         The page the wall was hiding: the hairline frame draws itself and the
         wall enters from the left. Nothing is revealed yet — the opening it
         leaves behind it is still closed. */
      if (wall) {
        tl.fromTo(
          wall,
          { xPercent: wallAt(-28) },
          { xPercent: wallAt(-6), duration: band(1), ease: "power2.in" },
          0,
        );
      }
      if (contentRef.current) {
        tl.fromTo(
          contentRef.current,
          { clipPath: revealAt(-28) },
          { clipPath: revealAt(-6), duration: band(1), ease: "power2.in" },
          0,
        );
      }
      if (frameLines.length) {
        tl.fromTo(
          frameLines,
          { scaleY: 0, opacity: 0 },
          {
            scaleY: 1,
            opacity: 1,
            duration: 0.55,
            stagger: 0.07,
            ease: "power2.out",
          },
          0,
        );
      }
      tl.fromTo(
        eyebrowRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" },
        band(3) + 0.08,
      );
      if (eyebrowRule) {
        tl.fromTo(
          eyebrowRule,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.6, ease: "power2.out" },
          band(3) - 0.09,
        );
      }

      /* ── 15–30 · PREPARE ─────────────────────────────────────────────
         The wall arrives at the name and the opening reaches the left
         column. Nothing is legible yet — the type is still in its masks,
         waiting on the wall. */
      wallTo(6, band(2) - band(1), "power2.out", band(1));

      /* ── 30–45 · CONTACT / RESISTANCE ─────────────────────────────────
         Applied, and the wall does not move: four viewport widths in half
         a second, decelerating. Nothing behind it changes. */
      wallTo(10, band(3) - band(2), "sine.inOut", band(2));

      /* ── 45–60 · PUSH ─────────────────────────────────────────────────
         The wall leans into it. The composition takes the strain — the whole
         column compresses a few pixels and eases back. */
      wallTo(24, band(4) - band(3), "power1.inOut", band(3));
      tl.fromTo(
        contentRef.current,
        { x: 0 },
        { x: -5, duration: 0.24, ease: "power2.in", yoyo: true, repeat: 1 },
        band(3) + 0.08,
      );

      /* ── 60–75 · BREAKTHROUGH ─────────────────────────────────────────
         The wall gives way and moves decisively — and the opening it leaves
         is the name. AARYAN and PATEL come up out of their masks as the
         edge crosses them, one typographic system rather than a dozen
         letters flying apart, and the tracking tightens into the finished
         name. The statement and the actions are uncovered behind them. */
      wallTo(74, band(5) - band(4), "power3.in", band(4));
      tl.fromTo(
        aaryan,
        { yPercent: 104, xPercent: -3, opacity: 0.3 },
        {
          yPercent: 0,
          xPercent: 0,
          opacity: 1,
          duration: 0.66,
          stagger: 0.028,
          ease: "power3.out",
        },
        band(3) + 0.06,
      );
      tl.fromTo(
        patel,
        { yPercent: 104, xPercent: -3, opacity: 0.3 },
        {
          yPercent: 0,
          xPercent: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.026,
          ease: "power4.out",
        },
        band(3) + 0.31,
      );
      // The smallest possible overshoot — a letter's worth, then still.
      tl.to(
        patel,
        { yPercent: -2.5, duration: 0.2, ease: "power2.out", yoyo: true, repeat: 1 },
        band(3) + 1.05,
      );
      tl.fromTo(
        titleRef.current,
        { letterSpacing: "-0.08em" },
        { letterSpacing: "-0.05em", duration: 0.95, ease: "power2.inOut" },
        band(3) + 0.12,
      );
      tl.fromTo(
        statementRef.current,
        { clipPath: "inset(0% 0% 100% 0%)", y: 16 },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          y: 0,
          duration: 0.7,
          ease: "power3.out",
        },
        band(3) + 0.55,
      );
      tl.fromTo(
        ctaRef.current,
        { clipPath: "inset(0% 0% 100% 0%)", y: 12 },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          y: 0,
          duration: 0.6,
          ease: "power3.out",
        },
        band(3) + 0.75,
      );

      /* ── 75–90 · REVEAL ───────────────────────────────────────────────
         The wall crosses the right of the frame, and everything standing
         in the portrait column is revealed by it: the frame's mask parts,
         the disciplines slide in from the right. */
      wallTo(132, band(6) - band(5), "power2.out", band(5));
      tl.fromTo(
        portraitMaskRef.current,
        { clipPath: "inset(18% 12% 18% 12%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "power2.inOut" },
        band(4) + 0.56,
      );
      tl.fromTo(
        portraitRef.current,
        { opacity: 0, scale: 0.985 },
        { opacity: 1, scale: 1, duration: 0.85, ease: "power3.out" },
        band(4) + 0.56,
      );
      tl.fromTo(
        disciplines,
        { opacity: 0, x: 26 },
        { opacity: 1, x: 0, duration: 0.62, stagger: 0.08, ease: "power3.out" },
        band(4) + 0.79,
      );

      /* ── 90–100 · SETTLEMENT ──────────────────────────────────────────
         The scroll invitation arrives last, the portrait settles a
         fraction, and the wall is guaranteed gone. Nothing keeps moving
         after this — the final frame is calm and still. */
      tl.fromTo(
        cueRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.45, ease: "power2.out" },
        band(6) + 0.04,
      );
      tl.fromTo(
        portraitRef.current,
        { y: 3 },
        { y: 0, duration: 0.4, ease: "power2.out" },
        band(6) + 0.08,
      );
      if (wall) {
        tl.to(wall, { opacity: 0, duration: 0.3, ease: "power1.out" }, band(6) + 0.2);
      }

      /* ── THE TWO DRIVERS ──────────────────────────────────────────────
         `load` plays the opening once so nobody misses it; `scrollRaw` is the
         hero's own travel. The playhead is the smaller of the two, which makes
         the whole sequence scrubbable in both directions with no second
         animation and nothing to reset: scroll back up and the identical
         timeline runs backwards. */
      const OPEN_SHARE = 0.78;
      const load = { p: 0 };
      const scrollRaw = { p: 0 };
      let applied = -1;
      const apply = () => {
        const scrollP =
          1 - clamp01((scrollRaw.p - OPEN_SHARE) / (1 - OPEN_SHARE));
        const next = Math.min(load.p, scrollP);
        if (Math.abs(next - applied) < 0.0004) return;
        applied = next;
        tl.progress(next);
      };

      gsap.to(load, { p: 1, duration: T, ease: "none", onUpdate: apply });
      gsap.to(scrollRaw, {
        p: 1,
        ease: "none",
        onUpdate: apply,
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom top",
          scrub: SCRUB_FLOW,
          invalidateOnRefresh: true,
        },
      });
      apply();
    }, root);

    return () => ctx.revert();
  }, [ready, prefersReduced]);

  // Layered pointer depth (05 — hero visual behaviour): the portrait is a
  // small multi-layer system — the frame shifts a few px toward the cursor
  // while the photo itself shifts slightly more (parallax between layers),
  // so the figure feels embedded in the page rather than pasted on it.
  // rAF-throttled, fine pointer + motion OK only, CSS-variable driven so no
  // React state updates per frame.
  useLayoutEffect(() => {
    if (prefersReduced) return;
    const visual = rootRef.current?.querySelector<HTMLElement>("[data-hero-part='visual']");
    if (!visual) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const frame = visual.querySelector<HTMLElement>("[data-portrait-frame]");
    const photo = visual.querySelector<HTMLElement>("[data-portrait-photo]");
    if (!frame || !photo) return;

    let raf = 0;
    let px = 0;
    let py = 0;
    let tx = 0;
    let ty = 0;

    const tick = () => {
      px += (tx - px) * 0.12;
      py += (ty - py) * 0.12;
      frame.style.setProperty("--depth-x", px.toFixed(2));
      frame.style.setProperty("--depth-y", py.toFixed(2));
      photo.style.setProperty("--depth-x", (px * 1.6).toFixed(2));
      photo.style.setProperty("--depth-y", (py * 1.6).toFixed(2));
      raf = Math.abs(tx - px) > 0.01 || Math.abs(ty - py) > 0.01 ? requestAnimationFrame(tick) : 0;
    };

    const onMove = (e: PointerEvent) => {
      const rect = frame.getBoundingClientRect();
      // Bounded displacement: ±6px on the frame, ±9.6px on the photo.
      tx = gsap.utils.clamp(-6, 6, ((e.clientX - (rect.left + rect.width / 2)) / rect.width) * 24);
      ty = gsap.utils.clamp(-6, 6, ((e.clientY - (rect.top + rect.height / 2)) / rect.height) * 24);
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      if (raf) cancelAnimationFrame(raf);
      frame.style.removeProperty("--depth-x");
      frame.style.removeProperty("--depth-y");
      photo.style.removeProperty("--depth-x");
      photo.style.removeProperty("--depth-y");
    };
  }, [prefersReduced]);

  // Scroll-linked exit — typographic drift only, on transforms. Opacity is NOT
  // touched by this effect, so the description can never end up faint at any
  // scroll position, in either direction.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.to(titleRef.current, {
        yPercent: -22,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom top",
          scrub: 0.5,
        },
      });
      gsap.to(indexRef.current, {
        y: -30,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom top",
          scrub: 0.8,
        },
      });
      gsap.to(portraitRef.current, {
        yPercent: 14,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom top",
          scrub: SCRUB_HEAVY,
        },
      });
      // The photo sits INSIDE its masked frame and drifts at a different
      // rate than the frame — layered depth (45 — image parallax), bounded,
      // reversed by the scrub.
      gsap.fromTo(
        () => rootRef.current?.querySelector("[data-portrait-photo]") ?? null,
        { yPercent: -4 },
        {
          yPercent: 4,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom top",
            scrub: SCRUB_HEAVY,
          },
        },
      );
      // The description drifts vertically only — opacity stays 1.
      gsap.to(copyRef.current, {
        y: 44,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom top",
          scrub: SCRUB_FLOW,
        },
      });
      // The name fragments and the scroll cue are NOT animated here: the
      // opening timeline above owns them, so the sequence that plays on load
      // and the one that reverses on scroll-up are literally the same motion,
      // not two motions that have to be kept in agreement.
    }, root);

    return () => ctx.revert();
  }, [prefersReduced]);

  return (
    <section
      ref={rootRef}
      id="home"
      data-section="hero"
      className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden pt-32 pb-16 sm:pb-20"
    >
      {/* Hairline frame — an editorial page grid the composition hangs from */}
      <div
        aria-hidden="true"
        data-hero-frame
        className="pointer-events-none absolute inset-x-0 top-24 bottom-24 hidden justify-between px-5 sm:px-8 lg:flex"
      >
        <span className="w-px origin-top bg-ink/[0.06]" />
        <span className="w-px origin-top bg-ink/[0.06]" />
        <span className="w-px origin-top bg-ink/[0.06]" />
        <span className="w-px origin-top bg-ink/[0.06]" />
      </div>

      {/* ══ THE WALL ══
          The preloader pushed it; here it finishes its travel across the
          frame, receding BEHIND the composition it was hiding. Same stone
          tone as the loading wall, same coursed face, a real leading edge
          and a cast shadow, so it reads as the object it is and not a
          graphic wipe. It is painted behind the type deliberately: the
          portfolio is never covered a second time, it is only uncovered.
          Never rendered under reduced motion. */}
      {!prefersReduced && (
        <div
          ref={wallRef}
          aria-hidden="true"
          data-hero-wall
          className="pointer-events-none absolute inset-y-0 -left-[28vw] w-[28vw] will-change-transform"
        >
          <div className="absolute inset-0 bg-secondary" />
          <div
            className="absolute inset-0 opacity-70"
            style={{
              backgroundImage:
                "repeating-linear-gradient(to bottom, transparent 0 43px, color-mix(in srgb, var(--ink) 7%, transparent) 43px 44px)",
            }}
          />
          {/* leading edge + the shadow it casts into the room */}
          <div className="absolute inset-y-0 right-0 w-px bg-ink/15" />
          <div
            className="absolute inset-y-0 right-0 w-20"
            style={{
              backgroundImage:
                "linear-gradient(to right, transparent, color-mix(in srgb, var(--ink) 11%, transparent))",
            }}
          />
        </div>
      )}

      {/* ══ THE OPENING ══
          The composition below is revealed by one clip that tracks the wall's
          leading edge (see the timeline), so nothing is ever visible before
          the wall has uncovered it. */}
      <div
        ref={contentRef}
        className="relative mx-auto w-full max-w-[1240px] px-5 sm:px-8"
      >
        {/* ── Eyebrow ── (data-hero-part: eyebrow) ── */}
        <p
          ref={eyebrowRef}
          data-hero-part="eyebrow"
          className="eyebrow flex items-center gap-3"
        >
          <span className="inline-block h-px w-10 origin-left bg-ink/25" aria-hidden="true" />
          {site.eyebrow}
        </p>

        {/* ── The name — assembled from fragments, never faded ──
            Each letter is a masked fragment so Scene 03 can displace and
            align them; reading order and semantics stay intact for AT. */}
        <h1
          ref={titleRef}
          data-hero-part="name"
          className="relative z-10 mt-6 text-[clamp(3.6rem,13.5vw,11.5rem)] leading-[0.86] font-bold tracking-[-0.08em] text-foreground uppercase will-change-[letter-spacing]"
        >
          {["Aaryan", "Patel"].map((word) => (
            <span
              key={word}
              data-name-word={word}
              className="block overflow-hidden pb-[0.06em]"
            >
              {word.split("").map((letter, i) => (
                <span
                  key={`${word}-${i}`}
                  data-name-fragment
                  aria-hidden="true"
                  className="inline-block will-change-transform"
                >
                  {letter}
                </span>
              ))}
              {word === "Patel" ? (
                <span
                  data-name-fragment
                  aria-hidden="true"
                  className="inline-block font-display font-normal normal-case italic tracking-normal text-cool will-change-transform"
                >
                  .
                </span>
              ) : null}
            </span>
          ))}
          <span className="sr-only">Aaryan Patel</span>
        </h1>

        {/* ── Discipline index — right-aligned typographic column ── */}
        <ul
          ref={indexRef}
          data-hero-part="positioning"
          className="mt-10 space-y-2.5 text-right lg:absolute lg:top-24 lg:right-8 lg:mt-0 lg:w-56 xl:right-12"
          aria-label="Disciplines"
        >
          {disciplines.map((d) => (
            <li
              key={d.index}
              className="flex items-baseline justify-end gap-3 leading-tight"
            >
              <span
                aria-hidden="true"
                className="font-display text-[13px] italic text-bronze/70"
              >
                {d.index}
              </span>
              <span className="text-[14px] font-semibold tracking-tight text-foreground sm:text-[15px]">
                {d.label}
              </span>
            </li>
          ))}
        </ul>

        {/* ── Asymmetric two-column base: statement left, portrait right ── */}
        <div className="mt-12 grid gap-x-10 gap-y-12 lg:mt-16 lg:grid-cols-12">
          {/* Description — deliberate secondary position, strong contrast */}
          <div
            ref={copyRef}
            data-hero-part="statement"
            className="lg:col-span-5 lg:col-start-1"
          >
            <div ref={statementRef} className="flex gap-5">
              <span
                aria-hidden="true"
                className="mt-[0.35rem] w-px shrink-0 self-stretch bg-bronze/70"
              />
              <p className="max-w-md text-[15.5px] leading-relaxed font-medium text-foreground md:text-[16.5px]">
                {heroSummary}
              </p>
            </div>

            {/* ── CTAs + direct line ── (data-hero-part: actions) ── */}
            <div ref={ctaRef} data-hero-part="actions">
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Magnetic>
                  <a
                    href="#experience"
                    data-cursor
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection("#experience");
                    }}
                    className="group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-[13.5px] font-semibold text-primary-foreground transition-all duration-300 hover:bg-[#1c2c40]"
                  >
                    View Experience
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                </Magnetic>
                <Magnetic strength={0.18}>
                  <a
                    href="/Aaryan-Patel-Resume.pdf"
                    download="Aaryan Patel Resume.pdf"
                    data-cursor
                    className="group inline-flex items-center gap-2 rounded-full border border-ink/20 bg-transparent px-6 py-3 text-[13.5px] font-semibold text-foreground transition-all duration-300 hover:border-ink/40 hover:bg-card"
                  >
                    <FileDown className="h-4 w-4" aria-hidden="true" />
                    Download Resume
                  </a>
                </Magnetic>
              </div>

              <ul className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-[12.5px]">
                <li>
                  <a
                    href={`mailto:${contact.email}`}
                    data-cursor
                    className="group flex items-center gap-2 text-ink-soft transition-colors hover:text-foreground"
                  >
                    <Mail className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                    <span className="link-underline">{contact.email}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={contact.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor
                    className="group flex items-center gap-2 text-ink-soft transition-colors hover:text-foreground"
                  >
                    <Linkedin className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                    <span className="link-underline">LinkedIn</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Portrait — supplied photograph, offset against the statement */}
          <div
            ref={portraitRef}
            data-hero-part="visual"
            className="max-w-[300px] self-end lg:col-span-4 lg:col-start-9 lg:max-w-none"
          >
            <figure>
              <div
                ref={portraitMaskRef}
                data-portrait-frame
                className="aspect-[4/5] overflow-hidden rounded-sm border border-ink/15 shadow-[0_34px_90px_-34px_rgba(36,54,77,0.4)] will-change-[clip-path]"
                style={{ transform: "translate3d(var(--depth-x, 0), var(--depth-y, 0), 0)" }}
              >
                <div
                  data-portrait-photo
                  className="h-full w-full will-change-transform"
                  style={{
                    transform: "translate3d(var(--depth-x, 0), var(--depth-y, 0), 0) scale(1.06)",
                  }}
                >
                  <Portrait
                    alt={`Portrait of ${site.name}`}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <figcaption className="mt-4 flex items-baseline justify-between gap-4">
                <p className="text-[13px] font-semibold text-foreground">
                  {site.name}
                </p>
                <p className="text-[11.5px] text-ink-muted">
                  {site.role}
                </p>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>

      {/* scroll invitation (data-hero-part: scroll-invitation — Phase 2 hook) */}
      <div
        ref={cueRef}
        data-hero-part="scroll-invitation"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2.5 md:flex"
      >
        <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-ink-muted">
          Scroll
        </span>
        <span className="relative h-10 w-px overflow-hidden bg-ink/15">
          <span
            className="absolute left-0 top-0 h-4 w-px bg-primary animate-[scrolldot_1.8s_ease-in-out_infinite]"
            aria-hidden="true"
          />
        </span>
        <ArrowDown className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
      </div>
    </section>
  );
}
