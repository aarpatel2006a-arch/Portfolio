import { ArrowDown, ArrowUpRight, FileDown, Linkedin, Mail, MapPin } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { contact, heroSummary, rotatingTitles, site } from "@/data/personal";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { scrollToSection } from "@/lib/scroll";
import { Magnetic } from "./Magnetic";
import { Portrait } from "./Portrait";

/** Rotating role titles with a masked cross-fade (no typewriter effect). */
function RotatingTitle() {
  const textRef = useRef<HTMLSpanElement>(null);
  const [index, setIndex] = useState(0);
  const prefersReduced = usePrefersReducedMotion();

  useLayoutEffect(() => {
    if (prefersReduced) return;
    let disposed = false;
    let activeEl = textRef.current;
    let interval: ReturnType<typeof setInterval>;

    const cycle = () => {
      const el = textRef.current;
      if (!el || disposed) return;
      activeEl = el;
      const tl = gsap.timeline({
        onComplete: () => {
          if (disposed) return;
          interval = setTimeout(() => cycle(), 3000);
        },
      });
      tl.to(el, {
        y: -16,
        opacity: 0,
        filter: "blur(6px)",
        duration: 0.45,
        ease: "power2.in",
        onComplete: () => {
          setIndex((i) => (i + 1) % rotatingTitles.length);
        },
      });
    };

    interval = setTimeout(() => cycle(), 3200);
    return () => {
      disposed = true;
      clearTimeout(interval);
      if (activeEl) gsap.killTweensOf(activeEl);
    };
  }, [prefersReduced]);

  // after the title swaps, animate it back in
  useLayoutEffect(() => {
    if (prefersReduced) return;
    const el = textRef.current;
    if (!el) return;
    gsap.fromTo(
      el,
      { y: 16, opacity: 0, filter: "blur(6px)" },
      { y: 0, opacity: 1, filter: "blur(0px)", duration: 0.6, ease: "power3.out" },
    );
  }, [index, prefersReduced]);

  return (
    <span className="relative inline-block h-[1.6em] overflow-hidden align-bottom">
      <span
        ref={textRef}
        key={index}
        className="inline-block will-change-transform"
      >
        {rotatingTitles[index]}
      </span>
    </span>
  );
}

export function Hero({ ready }: { ready: boolean }) {
  const prefersReduced = usePrefersReducedMotion();
  const rootRef = useRef<HTMLElement>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const tagRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const portraitMaskRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const ranRef = useRef(false);

  // Entrance choreography — each word enters from a unique direction
  // creating a choreographed, editorial reveal
  useLayoutEffect(() => {
    if (!ready || ranRef.current) return;
    ranRef.current = true;
    const root = rootRef.current;
    if (!root) return;

    if (prefersReduced) return; // everything is visible by default

    const tl = gsap.timeline({ defaults: { ease: "power4.out" } });

    // Word 0 "WE" — rises from below with slight left skew
    tl.fromTo(
      wordRefs.current[0],
      { yPercent: 120, x: -20, opacity: 0, filter: "blur(10px)", skewY: -2 },
      { yPercent: 0, x: 0, opacity: 1, filter: "blur(0px)", skewY: 0, duration: 1.2 },
      0,
    )
    // Word 1 "BUILD" — rises from below with slight right skew
    .fromTo(
      wordRefs.current[1],
      { yPercent: 120, x: 20, opacity: 0, filter: "blur(10px)", skewY: 2 },
      { yPercent: 0, x: 0, opacity: 1, filter: "blur(0px)", skewY: 0, duration: 1.2 },
      0.08,
    )
    // Word 2 "premium." — scales in from center with blur
    .fromTo(
      wordRefs.current[2],
      { yPercent: 80, opacity: 0, filter: "blur(12px)", scale: 0.96 },
      { yPercent: 0, opacity: 1, filter: "blur(0px)", scale: 1, duration: 1.3 },
      0.16,
    )
    // Eyebrow slides in
    .fromTo(
      tagRef.current,
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.6 },
      "-=0.7",
    )
    // Supporting copy — rises + deblurs
    .fromTo(
      copyRef.current,
      { opacity: 0, y: 22, filter: "blur(4px)" },
      { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8 },
      "-=0.5",
    )
    // Portrait — clip-path mask reveal from inside
    .fromTo(
      portraitMaskRef.current,
      { clipPath: "inset(18% 18% 18% 18%)" },
      { clipPath: "inset(0% 0% 0% 0%)", duration: 1.0, ease: "power3.out" },
      "-=0.6",
    )
    .fromTo(
      portraitRef.current,
      { opacity: 0, scale: 0.97 },
      { opacity: 1, scale: 1, duration: 0.9 },
      "-=0.9",
    )
    // CTAs stagger in
    .fromTo(
      ctaRef.current,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.6 },
      "-=0.5",
    )
    // Scroll cue fades in
    .fromTo(
      cueRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.6 },
      "-=0.3",
    );

    return () => {
      tl.kill();
      ranRef.current = false;
      // If StrictMode killed the timeline mid-animation, elements would be
      // stuck at opacity:0. Clear all GSAP inline styles so they fall back
      // to their natural CSS state (visible) on the second mount.
      [wordRefs.current, tagRef.current, copyRef.current, portraitRef.current, portraitMaskRef.current, ctaRef.current, cueRef.current].forEach((el) => {
        if (el) gsap.set(el, { clearProps: "all" });
      });
    };
  }, [ready, prefersReduced]);

  // Cinematic grouped parallax — multiple layers at different scroll rates
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReduced) return;

    const ctx = gsap.context(() => {
      // Title drifts upward — the fastest layer (foreground)
      gsap.to(titleRef.current, {
        yPercent: -16,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom top",
          scrub: 0.5,
        },
      });

      // Portrait moves slower (deeper layer) + subtle scale increase
      gsap.to(portraitRef.current, {
        yPercent: 10,
        scale: 1.05,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom top",
          scrub: 1,
        },
      });

      // Copy fades + shifts at a moderate rate
      gsap.to(copyRef.current, {
        yPercent: 6,
        opacity: 0.25,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom top",
          scrub: 0.7,
        },
      });

      // CTA fades out earliest (closest to viewer)
      gsap.to(ctaRef.current, {
        opacity: 0,
        y: -16,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "15% top",
          end: "55% top",
          scrub: 0.4,
        },
      });

      // Scroll cue fades out quickly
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

      // Eyebrow drifts upward faster than content
      gsap.to(tagRef.current, {
        yPercent: -40,
        opacity: 0,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "5% top",
          end: "40% top",
          scrub: 0.5,
        },
      });
    }, root);

    return () => ctx.revert();
  }, [prefersReduced]);

  return (
    <section
      ref={rootRef}
      id="home"
      className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden pt-32 pb-14 sm:pb-16"
    >
      <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8">
        <div ref={tagRef} className="eyebrow flex items-center gap-3">
          <span className="inline-block h-px w-10 bg-ink/25" aria-hidden="true" />
          {site.eyebrow}
        </div>

        <div className="mt-8 grid gap-x-8 gap-y-12 lg:grid-cols-12 lg:items-start">
          {/* ── Oversized headline — each word wrapped individually ── */}
          <h1
            ref={titleRef}
            className="relative z-10 order-1 text-[clamp(3.2rem,9.2vw,7.75rem)] font-bold leading-[0.92] tracking-[-0.05em] text-foreground lg:col-span-8 lg:row-span-2 lg:order-none"
          >
            <span className="block overflow-hidden pb-1">
              <span
                ref={(el) => { wordRefs.current[0] = el; }}
                className="block will-change-transform"
              >
                WE
              </span>
            </span>
            <span className="block overflow-hidden pb-1">
              <span
                ref={(el) => { wordRefs.current[1] = el; }}
                className="block will-change-transform"
              >
                BUILD
              </span>
            </span>
            <span className="block overflow-hidden pb-2">
              <span
                ref={(el) => { wordRefs.current[2] = el; }}
                className="block will-change-transform"
              >
                <span className="font-display font-normal italic text-cool">
                  premium.
                </span>
              </span>
            </span>
          </h1>

          {/* ── Supporting copy ── */}
          <div
            ref={copyRef}
            className="order-2 lg:order-none lg:col-span-5"
          >
            <p className="flex items-center gap-3 text-[17px] font-semibold text-ink-soft">
              <span className="h-5 w-px bg-bronze/60" aria-hidden="true" />
              <RotatingTitle />
            </p>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-ink-muted">
              {heroSummary}
            </p>
            <p className="eyebrow mt-6">{site.tagline}</p>
          </div>

          {/* ── Editorial portrait with clip-path reveal ── */}
          <div
            ref={portraitRef}
            className="order-3 lg:order-none lg:col-span-4 lg:col-start-9 lg:-mt-28"
          >
            <figure className="relative">
              <div ref={portraitMaskRef} className="aspect-[4/5] overflow-hidden rounded-sm border border-ink/15 shadow-[0_34px_90px_-34px_rgba(36,54,77,0.4)] will-change-[clip-path]">
                <Portrait
                  alt={`Portrait of ${site.name}`}
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="mt-5">
                <div className="flex items-baseline justify-between gap-4">
                  <p className="text-lg font-bold tracking-tight text-foreground">
                    {site.name}
                  </p>
                  <span className="flex items-center gap-1.5 text-[11px] font-medium text-ink-muted">
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse-soft"
                      aria-hidden="true"
                    />
                    Available for hire
                  </span>
                </div>
                <p className="mt-0.5 text-sm font-semibold text-foreground">
                  {site.role}
                </p>
                <p className="text-[12.5px] text-ink-muted">
                  {site.positioning}
                </p>
              </figcaption>
            </figure>

            <ul className="mt-5 space-y-2 border-t border-ink/10 pt-4 text-[12.5px]">
              <li>
                <a
                  href={`mailto:${contact.email}`}
                  data-cursor
                  className="group flex items-center gap-2.5 text-ink-soft transition-colors hover:text-foreground"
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
                  className="group flex items-center gap-2.5 text-ink-soft transition-colors hover:text-foreground"
                >
                  <Linkedin className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                  <span className="link-underline">{contact.linkedinLabel}</span>
                </a>
              </li>
              <li className="flex items-center gap-2.5 text-ink-soft">
                <MapPin className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                {contact.location}
              </li>
            </ul>
          </div>

          {/* ── CTAs ── */}
          <div
            ref={ctaRef}
            className="order-4 lg:order-none lg:col-span-4 lg:col-start-9"
          >
            <div className="flex flex-wrap items-center gap-3.5">
              <Magnetic>
                <a
                  href="#work"
                  data-cursor
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection("#work");
                  }}
                  className="group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-[13.5px] font-semibold text-primary-foreground transition-all duration-300 hover:bg-[#1c2c40]"
                >
                  View My Work
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              </Magnetic>
              <Magnetic strength={0.18}>
                <a
                  href="#contact"
                  data-cursor
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection("#contact");
                  }}
                  className="group inline-flex items-center gap-2 rounded-full border border-ink/20 bg-transparent px-6 py-3 text-[13.5px] font-semibold text-foreground transition-all duration-300 hover:border-ink/40 hover:bg-card"
                >
                  Start a Project
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              </Magnetic>
              <a
                href="#services"
                data-cursor
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection("#services");
                }}
                className="group link-underline text-[13.5px] font-semibold text-foreground"
              >
                See Services
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* scroll cue */}
      <div
        ref={cueRef}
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
