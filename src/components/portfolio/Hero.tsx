import { ArrowDown, ArrowUpRight, FileDown, Linkedin, Mail, MapPin } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { contact, heroSummary, rotatingTitles, site } from "@/data/personal";
import { gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { scrollToSection } from "@/lib/scroll";
import { Magnetic } from "./Magnetic";

/** Portrait tile: shows /portrait.png when present, falls back to the monogram. */
function Portrait({ monogram }: { monogram: string }) {
  const [failed, setFailed] = useState(false);
  if (!failed) {
    return (
      <img
        src="/portrait.png"
        alt={`Portrait of ${site.name}`}
        onError={() => setFailed(true)}
        className="h-full w-full rounded-3xl object-cover"
        loading="eager"
      />
    );
  }
  return (
    <span className="font-display text-6xl italic text-primary sm:text-7xl">
      {monogram}
    </span>
  );
}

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
  const lineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const tagRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const chipsRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const ranRef = useRef(false);

  // entrance choreography
  useLayoutEffect(() => {
    if (!ready || ranRef.current) return;
    ranRef.current = true;
    const root = rootRef.current;
    if (!root) return;

    if (prefersReduced) return; // everything is visible by default

    const tween = gsap.timeline({ defaults: { ease: "power4.out" } });
    tween
      .fromTo(
        lineRefs.current,
        { yPercent: 118, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 1.15, stagger: 0.11 },
      )
      .fromTo(
        tagRef.current,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.6 },
        "-=0.65",
      )
      .fromTo(
        copyRef.current,
        { opacity: 0, y: 22 },
        { opacity: 1, y: 0, duration: 0.7 },
        "-=0.45",
      )
      .fromTo(
        ctaRef.current,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.6 },
        "-=0.4",
      )
      .fromTo(
        cardRef.current,
        { opacity: 0, y: 36, x: 0, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.9 },
        "-=0.7",
      )
      .fromTo(
        chipsRef.current?.children ?? [],
        { opacity: 0, scale: 0.85 },
        { opacity: 1, scale: 1, duration: 0.5, stagger: 0.08 },
        "-=0.5",
      )
      .fromTo(
        cueRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.6 },
        "-=0.3",
      );

    return () => {
      tween.kill();
    };
  }, [ready, prefersReduced]);

  // parallax fade on scroll + subtle card tilt (desktop only)
  useLayoutEffect(() => {
    const root = rootRef.current;
    const card = cardRef.current;
    if (!root) return;
    if (prefersReduced) return;

    const parallax = gsap.to(root, {
      yPercent: 7,
      opacity: 0.25,
      ease: "none",
      scrollTrigger: {
        trigger: root,
        start: "top top",
        end: "bottom 30%",
        scrub: 0.6,
      },
    });

    let tiltCleanup: (() => void) | undefined;
    if (
      card &&
      window.matchMedia("(pointer: fine)").matches
    ) {
      const onMove = (e: PointerEvent) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${(px * 7).toFixed(2)}deg) rotateX(${(-py * 7).toFixed(2)}deg)`;
      };
      const onLeave = () => {
        card.style.transform = "perspective(900px) rotateY(0deg) rotateX(0deg)";
      };
      card.addEventListener("pointermove", onMove);
      card.addEventListener("pointerleave", onLeave);
      tiltCleanup = () => {
        card.removeEventListener("pointermove", onMove);
        card.removeEventListener("pointerleave", onLeave);
      };
    }

    return () => {
      parallax.scrollTrigger?.kill();
      parallax.kill();
      tiltCleanup?.();
    };
  }, [prefersReduced]);

  return (
    <section
      ref={rootRef}
      id="home"
      className="relative flex min-h-[100svh] items-center overflow-hidden pt-28 pb-16"
    >
      <div className="mx-auto grid w-full max-w-[1180px] items-center gap-14 px-5 sm:px-8 lg:grid-cols-12 lg:gap-8">
        {/* ── Copy ── */}
        <div className="lg:col-span-7">
          <div ref={tagRef} className="eyebrow flex items-center gap-3">
            <span className="inline-block h-px w-10 bg-ink/25" aria-hidden="true" />
            {site.eyebrow}
          </div>

          <h1 className="mt-7 text-[clamp(3rem,8.2vw,6.75rem)] font-semibold leading-[0.95] tracking-[-0.045em] text-foreground">
            <span className="block overflow-hidden pb-1">
              <span ref={(el) => { lineRefs.current[0] = el; }} className="block will-change-transform">
                BUSINESS.
              </span>
            </span>
            <span className="block overflow-hidden pb-1">
              <span ref={(el) => { lineRefs.current[1] = el; }} className="block will-change-transform">
                FINANCE.
              </span>
            </span>
            <span className="block overflow-hidden pb-2">
              <span ref={(el) => { lineRefs.current[2] = el; }} className="block will-change-transform">
                <span className="font-display font-normal italic text-cool">strategy.</span>
              </span>
            </span>
          </h1>

          <div ref={copyRef} className="mt-8 flex max-w-xl flex-col gap-5">
            <p className="flex items-center gap-3 text-lg font-medium text-ink-soft">
              <span className="h-5 w-px bg-primary/60" aria-hidden="true" />
              <RotatingTitle />
            </p>
            <p className="text-base leading-relaxed text-muted-foreground md:text-[17px]">
              {heroSummary}
            </p>
            <p className="eyebrow">{site.tagline}</p>
          </div>

          <div ref={ctaRef} className="mt-10 flex flex-wrap items-center gap-4">
            <Magnetic>
              <a
                href="#work"
                data-cursor
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection("#work");
                }}
                className="group inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-white shadow-[0_14px_40px_-14px_rgba(37,99,235,0.7)] transition-all duration-300 hover:bg-[#1d4ed8] hover:shadow-[0_18px_50px_-14px_rgba(37,99,235,0.85)]"
              >
                Explore My Work
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </Magnetic>
            <Magnetic strength={0.18}>
              <a
                href="/resume"
                data-cursor
                className="group inline-flex items-center gap-2 rounded-full border border-ink/12 bg-white/60 px-7 py-3.5 text-sm font-semibold text-foreground backdrop-blur-md transition-all duration-300 hover:border-white hover:bg-white hover:shadow-[0_14px_40px_-16px_rgba(23,37,84,0.25)]"
              >
                <FileDown className="h-4 w-4 text-ink-muted transition-transform duration-300 group-hover:translate-y-0.5" />
                Download Resume
              </a>
            </Magnetic>
            <a
              href="#contact"
              data-cursor
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("#contact");
              }}
              className="group link-underline text-sm font-semibold text-foreground"
            >
              Let's Connect
            </a>
          </div>
        </div>

        {/* ── Editorial profile card ── */}
        <div className="relative lg:col-span-5">
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 -z-10 h-[120%] w-[120%] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(37,99,235,0.14) 0%, rgba(56,189,248,0.08) 38%, transparent 68%)",
            }}
          />
          <div ref={cardRef} className="relative mx-auto max-w-sm will-change-transform">
            <div className="glass rounded-[2rem] p-7 sm:p-8" data-cursor>
              <div className="flex items-center justify-between">
                <span className="eyebrow">Portrait</span>
                <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse-soft" />
                  Available
                </span>
              </div>

              <div className="mt-6 flex h-28 w-28 items-center justify-center overflow-hidden rounded-3xl border border-white/80 bg-gradient-to-br from-white/90 to-blue-50/80 shadow-[inset_0_1px_0_rgba(255,255,255,1),0_20px_50px_-20px_rgba(37,99,235,0.35)] sm:h-32 sm:w-32">
                <Portrait monogram={site.monogram} />
              </div>

              <h2 className="mt-6 text-2xl font-semibold tracking-tight text-foreground">
                {site.name}
              </h2>
              <p className="mt-1 text-sm font-medium text-primary">{site.role}</p>
              <p className="mt-0.5 text-[13px] text-ink-muted">{site.positioning}</p>

              <div className="mt-6 space-y-2.5">
                <a
                  href={`mailto:${contact.email}`}
                  data-cursor
                  className="flex items-center gap-2.5 text-[13px] text-ink-soft transition-colors hover:text-primary"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/80 bg-white/70">
                    <Mail className="h-3.5 w-3.5" />
                  </span>
                  {contact.email}
                </a>
                <a
                  href={contact.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor
                  className="flex items-center gap-2.5 text-[13px] text-ink-soft transition-colors hover:text-primary"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/80 bg-white/70">
                    <Linkedin className="h-3.5 w-3.5" />
                  </span>
                  {contact.linkedinLabel}
                </a>
                <div className="flex items-center gap-2.5 text-[13px] text-ink-soft">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/80 bg-white/70">
                    <MapPin className="h-3.5 w-3.5" />
                  </span>
                  {contact.location}
                </div>
              </div>
            </div>

            {/* floating capability chips */}
            <div ref={chipsRef} className="hidden sm:block">
              <span className="glass-chip animate-float absolute -left-8 top-10 rounded-full px-4 py-2 text-xs font-medium text-ink-soft">
                Business Analysis
              </span>
              <span
                className="glass-chip animate-float absolute -right-10 top-1/3 rounded-full px-4 py-2 text-xs font-medium text-ink-soft"
                style={{ animationDelay: "-3s" }}
              >
                Research
              </span>
              <span
                className="glass-chip animate-float absolute -left-6 bottom-16 rounded-full px-4 py-2 text-xs font-medium text-ink-soft"
                style={{ animationDelay: "-6s" }}
              >
                Strategy &amp; Consulting
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* scroll cue */}
      <div
        ref={cueRef}
        className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2.5 md:flex"
      >
        <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-ink-muted">
          Scroll
        </span>
        <span className="relative h-10 w-px overflow-hidden bg-ink/15">
          <span
            className="absolute left-0 top-0 h-4 w-px bg-primary animate-[scrolldot_1.8s_ease-in-out_infinite]"
            style={{
              animation:
                "scrolldot 1.8s ease-in-out infinite",
            }}
          />
        </span>
        <ArrowDown className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
      </div>
    </section>
  );
}
