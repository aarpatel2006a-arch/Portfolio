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
  const indexRef = useRef<HTMLUListElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const portraitMaskRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const eyebrowRef = useRef<HTMLParagraphElement>(null);

  // ── SCENE 03/04 — NAME ASSEMBLY ─────────────────────────────────────────
  // The identity is CONSTRUCTED, never faded: each name word is split into
  // fragments (one per letter) that sit displaced inside their masks —
  // sheared, shifted, uneven tracking — then align: fragments settle,
  // tracking tightens, shear resolves, and the word locks into place.
  // AARYAN first, PATEL answering from below, then a deliberate PAUSE
  // (identity lock) before the disciplines, statement, portrait, nav and
  // scroll invitation are allowed in. Every tween RESOLVES at opacity 1.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (!ready || prefersReduced) return;

    const fragments = Array.from(
      root.querySelectorAll<HTMLElement>("[data-name-fragment]"),
    );
    const tl = gsap.timeline({ defaults: { ease: "power4.out" } });

    // fragments rise into their word masks — displaced, sheared, apart
    tl.fromTo(
      fragments,
      {
        yPercent: (i) => 70 + ((i * 37) % 45),
        xPercent: (i) => ((i % 2 === 0 ? -1 : 1) * (8 + ((i * 13) % 22))),
        rotate: (i) => ((i % 2 === 0 ? -1 : 1) * (4 + ((i * 7) % 9))),
        opacity: 0.4,
      },
      {
        yPercent: 0,
        xPercent: 0,
        rotate: 0,
        opacity: 1,
        duration: 0.9,
        ease: "power4.out",
        stagger: { each: 0.055, from: "start" },
      },
      0.05,
    )
      // alignment pass — the whole name line tightens into place
      .to(titleRef.current, { letterSpacing: "-0.05em", duration: 0.7, ease: "power3.inOut" }, 0.75)
      // the eyebrow tag confirms the name
      .fromTo(
        eyebrowRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" },
        0.9,
      )
      // ── IDENTITY LOCK — a deliberate pause; nothing else moves yet ──
      .add("settled", 1.5)
      // discipline index answers the name
      .fromTo(
        indexRef.current?.children ?? [],
        { opacity: 0, x: 24 },
        { opacity: 1, x: 0, duration: 0.6, stagger: 0.07, ease: "power3.out" },
        "settled+=0.1",
      )
      .fromTo(
        portraitRef.current,
        { opacity: 0, scale: 0.98 },
        { opacity: 1, scale: 1, duration: 0.8, ease: "power3.out" },
        "settled+=0.15",
      )
      .fromTo(
        portraitMaskRef.current,
        { clipPath: "inset(16% 10% 16% 10%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "power3.inOut" },
        "settled+=0.15",
      )
      // The description's ONLY opacity tween — and it ends at 1, full stop.
      .fromTo(
        copyRef.current,
        { opacity: 0, y: 26 },
        { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" },
        "settled+=0.32",
      )
      .fromTo(
        ctaRef.current,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" },
        "settled+=0.5",
      )
      // scroll invitation last — the scene's final beat
      .fromTo(
        cueRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.5, ease: "power2.out" },
        "settled+=0.7",
      );

    return () => {
      tl.kill();
      // Interrupted run (StrictMode / fast unmount) → elements fall back to
      // their natural, fully visible CSS state. Refs are snapshotted once.
      const touched = [
        eyebrowRef.current,
        titleRef.current,
        indexRef.current,
        copyRef.current,
        portraitRef.current,
        portraitMaskRef.current,
        ctaRef.current,
        cueRef.current,
        ...fragments,
      ];
      touched.forEach((el) => {
        if (el) gsap.set(el, { clearProps: "all" });
      });
    };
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

  // Scroll-linked exit — typographic drift only. Opacity is NOT touched by
  // scroll anywhere in this component, so the description can never end up
  // faint at any scroll position, in either direction.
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
      gsap.to(cueRef.current, {
        opacity: 0,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "12% top",
          scrub: 0.3,
        },
      });

      // SCENE 07 — the name DISMANTLES as the hero is pushed out: the same
      // fragments that assembled on load scatter back apart (per-fragment
      // shear/drift, clipped by their word masks), so scrolling back down
      // reassembles the name. One geometry, two directions — scrub progress
      // is the single source of truth; there is no separate "reverse".
      const fragments = root.querySelectorAll<HTMLElement>("[data-name-fragment]");
      if (fragments.length) {
        gsap.to(fragments, {
          yPercent: (i) => -30 - ((i * 23) % 40),
          xPercent: (i) => ((i % 2 === 0 ? -1 : 1) * (6 + ((i * 11) % 18))),
          rotate: (i) => ((i % 2 === 0 ? -1 : 1) * (3 + ((i * 5) % 7))),
          opacity: 0.25,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "20% top",
            end: "80% top",
            scrub: 0.6,
          },
        });
      }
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
        className="pointer-events-none absolute inset-x-0 top-24 bottom-24 hidden justify-between px-5 sm:px-8 lg:flex"
      >
        <span className="w-px bg-ink/[0.06]" />
        <span className="w-px bg-ink/[0.06]" />
        <span className="w-px bg-ink/[0.06]" />
        <span className="w-px bg-ink/[0.06]" />
      </div>

      <div className="relative mx-auto w-full max-w-[1240px] px-5 sm:px-8">
        {/* ── Eyebrow ── (data-hero-part: eyebrow — Phase 2 hooks) ── */}
        <p
          ref={eyebrowRef}
          data-hero-part="eyebrow"
          className="eyebrow flex items-center gap-3"
        >
          <span className="inline-block h-px w-10 bg-ink/25" aria-hidden="true" />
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
            <span key={word} className="block overflow-hidden pb-[0.06em]">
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
            <div className="flex gap-5">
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
