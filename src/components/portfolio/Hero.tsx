import { ArrowDown, ArrowUpRight, FileDown, Linkedin, Mail, MapPin } from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import { contact, heroSummary, site } from "@/data/personal";
import { gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { scrollToSection } from "@/lib/scroll";
import { Magnetic } from "./Magnetic";
import { Portrait } from "./Portrait";

/** The four disciplines, in reading order — the hero's typographic spine. */
const disciplines = [
  { index: "01", label: site.role },
  { index: "02", label: "Banking & Finance" },
  { index: "03", label: "Strategy" },
  { index: "04", label: "Operations" },
] as const;

export function Hero({ ready }: { ready: boolean }) {
  const prefersReduced = usePrefersReducedMotion();
  const rootRef = useRef<HTMLElement>(null);
  const nameRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const disciplinesRef = useRef<HTMLUListElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const portraitMaskRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const eyebrowRef = useRef<HTMLParagraphElement>(null);

  // Entrance choreography — one controlled, staggered opening statement.
  // Every tween resolves at opacity: 1 and the element's natural color; a
  // cleanup clears all inline styles so nothing can stay stuck hidden.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    if (!ready || prefersReduced) return;

    const tl = gsap.timeline({ defaults: { ease: "power4.out" } });

    tl.fromTo(
      eyebrowRef.current,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" },
      0,
    )
      // The name rises out of its masks, word by word
      .fromTo(
        nameRefs.current,
        { yPercent: 112 },
        { yPercent: 0, duration: 1.1, stagger: 0.12 },
        0.08,
      )
      // The four disciplines set themselves in a typographic row
      .fromTo(
        disciplinesRef.current?.children ?? [],
        { opacity: 0, y: 18, clipPath: "inset(0% 0% 100% 0%)" },
        {
          opacity: 1,
          y: 0,
          clipPath: "inset(0% 0% -2% 0%)",
          duration: 0.7,
          stagger: 0.07,
          ease: "power3.out",
          clearProps: "clipPath",
        },
        0.55,
      )
      // The portrait blooms open
      .fromTo(
        portraitRef.current,
        { opacity: 0, scale: 0.98 },
        { opacity: 1, scale: 1, duration: 0.9, ease: "power3.out" },
        0.5,
      )
      .fromTo(
        portraitMaskRef.current,
        { clipPath: "inset(14% 8% 14% 8%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1,
          ease: "power3.inOut",
        },
        0.5,
      )
      // Supporting copy — ends fully opaque and readable
      .fromTo(
        copyRef.current,
        { opacity: 0, y: 22, clipPath: "inset(8% 0% 0% 0%)" },
        {
          opacity: 1,
          y: 0,
          clipPath: "inset(0% 0% -2% 0%)",
          duration: 0.9,
          ease: "power3.out",
          clearProps: "clipPath",
        },
        0.72,
      )
      // CTAs + direct line
      .fromTo(
        ctaRef.current,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" },
        0.9,
      )
      // Scroll cue
      .fromTo(
        cueRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.6, ease: "power2.out" },
        1.1,
      );

    return () => {
      tl.kill();
      // If the timeline is interrupted (StrictMode, fast unmount), elements
      // fall back to their natural, fully visible CSS state. Refs are read
      // once here so the cleanup always touches the mounted nodes.
      const touched = [
        eyebrowRef.current,
        ...nameRefs.current,
        disciplinesRef.current,
        copyRef.current,
        portraitRef.current,
        portraitMaskRef.current,
        ctaRef.current,
        cueRef.current,
      ];
      touched.forEach((el) => {
        if (el) gsap.set(el, { clearProps: "all" });
      });
    };
  }, [ready, prefersReduced]);

  // Scroll-linked exit — grouped parallax as the statement leaves the stage.
  // Every tween is scrubbed, so it plays forwards and backwards exactly.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReduced) return;

    const ctx = gsap.context(() => {
      // The name drifts up — the fastest layer (foreground)
      gsap.to(titleRef.current, {
        yPercent: -18,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom top",
          scrub: 0.5,
        },
      });

      // The disciplines follow at a gentler rate
      gsap.to(disciplinesRef.current, {
        y: -26,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom top",
          scrub: 0.8,
        },
      });

      // The portrait recedes — deeper layer with a whisper of scale
      gsap.to(portraitRef.current, {
        yPercent: 12,
        scale: 1.04,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom top",
          scrub: 1,
        },
      });

      // Supporting copy keeps drifting after the name has left
      gsap.to(copyRef.current, {
        y: 34,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom 88%",
          scrub: 0.7,
        },
      });

      // CTAs fade out early — they belong to the opening moment
      gsap.to(ctaRef.current, {
        opacity: 0,
        y: -14,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "18% top",
          end: "52% top",
          scrub: 0.4,
        },
      });

      // Scroll cue dissolves immediately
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

      // The eyebrow lifts away
      gsap.to(eyebrowRef.current, {
        yPercent: -60,
        opacity: 0,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "6% top",
          end: "38% top",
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
      className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden pt-28 pb-14 sm:pb-16"
    >
      <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8">
        {/* ── Eyebrow ── */}
        <p
          ref={eyebrowRef}
          className="eyebrow flex items-center gap-3"
        >
          <span className="inline-block h-px w-10 bg-ink/25" aria-hidden="true" />
          {site.eyebrow}
        </p>

        {/* ── The name — dominant, stacked, masked ── */}
        <h1
          ref={titleRef}
          className="relative z-10 mt-7 text-[clamp(3.4rem,12.5vw,10.5rem)] leading-[0.88] font-bold tracking-[-0.045em] text-foreground uppercase"
        >
          <span className="block overflow-hidden pb-[0.06em]">
            <span
              ref={(el) => { nameRefs.current[0] = el; }}
              className="block will-change-transform"
            >
              Aaryan
            </span>
          </span>
          <span className="block overflow-hidden pb-[0.08em]">
            <span
              ref={(el) => { nameRefs.current[1] = el; }}
              className="block will-change-transform"
            >
              Patel
              <span className="font-display font-normal normal-case italic tracking-normal text-cool">
                .
              </span>
            </span>
          </span>
        </h1>

        <div className="mt-10 grid gap-x-8 gap-y-12 lg:mt-14 lg:grid-cols-12 lg:items-start">
          {/* ── Disciplines — the four-line editorial spine ── */}
          <ul
            ref={disciplinesRef}
            className="order-2 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-ink/10 pt-6 sm:gap-x-10 lg:order-none lg:col-span-7 lg:grid-cols-4 lg:border-t-0 lg:pt-0"
            aria-label="Disciplines"
          >
            {disciplines.map((d) => (
              <li key={d.index} className="flex flex-col gap-2">
                <span
                  aria-hidden="true"
                  className="font-display text-[13px] italic leading-none text-bronze/70"
                >
                  {d.index}
                </span>
                <span className="text-[15px] font-semibold tracking-tight text-foreground sm:text-[16.5px]">
                  {d.label}
                </span>
              </li>
            ))}
          </ul>

          {/* ── Supporting copy — the professional statement ── */}
          <div
            ref={copyRef}
            className="order-3 lg:order-none lg:col-span-5 lg:col-start-8 lg:row-span-2"
          >
            <p className="max-w-md text-[15.5px] leading-relaxed text-ink-soft md:text-[16.5px]">
              {heroSummary}
            </p>
            <p className="eyebrow mt-6">{site.tagline}</p>

            {/* ── CTAs ── */}
            <div ref={ctaRef}>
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

              <ul className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-ink/10 pt-5 text-[12.5px]">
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
                <li className="flex items-center gap-2 text-ink-muted">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {contact.location}
                </li>
              </ul>
            </div>
          </div>

          {/* ── Editorial portrait ── */}
          <div
            ref={portraitRef}
            className="order-1 max-w-[320px] lg:order-none lg:col-span-4 lg:row-start-2 lg:max-w-none"
          >
            <figure>
              <div
                ref={portraitMaskRef}
                className="aspect-[4/5] overflow-hidden rounded-sm border border-ink/15 shadow-[0_34px_90px_-34px_rgba(36,54,77,0.4)] will-change-[clip-path]"
              >
                <Portrait
                  alt={`Portrait of ${site.name}`}
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="mt-4">
                <p className="text-[13px] font-semibold text-foreground">
                  {site.name}
                </p>
                <p className="text-[12px] text-ink-muted">
                  {site.role} — {site.positioning}
                </p>
              </figcaption>
            </figure>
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
