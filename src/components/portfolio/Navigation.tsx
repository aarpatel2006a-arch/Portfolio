import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { contact, site } from "@/data/personal";
import { primaryNav } from "@/data/navigation";
import { gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { cn } from "@/lib/utils";
import { lockScroll, scrollToSection, scrollToTop } from "@/lib/scroll";
import { Portrait } from "./Portrait";

const sectionIds = primaryNav.map((n) => n.href.slice(1));

function scrollTo(href: string) {
  if (href === "#home") {
    scrollToTop();
    return;
  }
  scrollToSection(href);
}

/** Continuous scroll-depth for glassmorphism intensity. */
function useScrollDepth() {
  const [depth, setDepth] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const scrollH = document.documentElement.scrollHeight - window.innerHeight;
      setDepth(scrollH > 0 ? Math.min(window.scrollY / scrollH, 1) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return depth;
}

export function Navigation({ ready = true }: { ready?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("home");
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const prefersReduced = usePrefersReducedMotion();
  const depth = useScrollDepth();

  // entrance — slides into place just after the hero headline begins
  useLayoutEffect(() => {
    if (!ready || prefersReduced) return;
    const header = headerRef.current;
    if (!header) return;
    const tween = gsap.fromTo(
      header,
      { y: -18, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.7,
        delay: 0.12,
        ease: "power3.out",
        // clear the transform when done so the header never becomes a
        // containing block for the position:fixed mobile menu inside it
        clearProps: "transform,opacity",
      },
    );
    return () => {
      tween.kill();
    };
  }, [ready, prefersReduced]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        }
      },
      { rootMargin: "-38% 0px -55% 0px" },
    );
    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  // Close the overlay on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // While the full-screen menu is open, stop the page behind it from
  // scrolling (wheel on desktop, touch on mobile) — restores on close.
  useEffect(() => {
    lockScroll(open);
    return () => lockScroll(false);
  }, [open]);

  const go = (href: string) => {
    setOpen(false);
    window.setTimeout(() => scrollTo(href), open ? 350 : 0);
  };

  return (
    <header
      ref={headerRef}
      className="no-print fixed inset-x-0 top-0 z-40 px-4 pt-3 sm:px-6"
    >
      {/* Compact floating pill */}
      <div
        className={cn(
          "relative z-40 mx-auto flex h-12 max-w-[1240px] items-center justify-between rounded-full border px-3 pl-4 transition-[background,backdrop-filter,box-shadow,border-color] duration-500 ease-out",
          scrolled
            ? "border-ink/10 shadow-[0_12px_40px_-20px_rgba(36,54,77,0.25)]"
            : "border-transparent",
        )}
        style={scrolled ? {
          background: `rgba(247,244,238,${0.6 + depth * 0.3})`,
          backdropFilter: `blur(${10 + depth * 8}px)`,
        } : undefined}
      >
        {/* Brand */}
        <a
          href="#home"
          data-cursor
          onClick={(e) => {
            e.preventDefault();
            go("#home");
          }}
          className="group flex items-center gap-2.5 rounded-md"
          aria-label={`${site.name} — home`}
        >
          <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full border border-ink/15 bg-card transition-transform duration-300 group-hover:scale-105">
            <Portrait className="text-xs" />
          </span>
          <span className="hidden text-[13px] font-bold tracking-tight text-foreground sm:block">
            {site.name}
          </span>
        </a>

        {/* Desktop links */}
        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {primaryNav.map((item) => (
              <li key={item.id}>
                <a
                  href={item.href}
                  data-cursor
                  onClick={(e) => {
                    e.preventDefault();
                    go(item.href);
                  }}
                  aria-current={active === item.id ? "true" : undefined}
                  className={cn(
                    "link-underline rounded-md px-3 py-1.5 text-[12.5px] font-semibold transition-colors duration-200",
                    active === item.id
                      ? "text-foreground"
                      : "text-ink-muted hover:text-foreground",
                  )}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <a
            href="/resume"
            data-cursor
            className="hidden items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-[12.5px] font-semibold text-primary-foreground transition-colors duration-300 hover:bg-[#1c2c40] sm:inline-flex"
          >
            Resume
            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full border transition-colors duration-300 lg:hidden",
              open
                ? "border-transparent bg-transparent text-foreground"
                : "border-ink/15 bg-card/70 text-foreground hover:bg-card",
            )}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Full-screen editorial mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-30 flex flex-col overflow-y-auto overscroll-contain bg-background px-6 pb-8 pt-24 sm:px-10 lg:hidden"
          >
            <nav aria-label="Mobile">
              <ul className="border-t border-ink/10">
                {primaryNav.map((item, i) => (
                  <motion.li
                    key={item.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 * i, duration: 0.35 }}
                    className="border-b border-ink/10"
                  >
                    <a
                      href={item.href}
                      onClick={(e) => {
                        e.preventDefault();
                        go(item.href);
                      }}
                      className={cn(
                        "group flex items-baseline justify-between gap-4 py-5",
                        active === item.id
                          ? "text-foreground"
                          : "text-ink-soft",
                      )}
                    >
                      <span className="text-3xl font-bold tracking-tight transition-colors group-hover:text-foreground">
                        {item.label}
                      </span>
                    </a>
                  </motion.li>
                ))}
              </ul>
            </nav>

            <div className="mt-auto flex items-end justify-between gap-6 pt-10">
              <div className="space-y-1.5">
                <p className="eyebrow">Direct line</p>
                <a
                  href={`mailto:${contact.email}`}
                  className="link-underline block text-sm font-medium text-foreground"
                >
                  {contact.email}
                </a>
                <a
                  href={contact.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline block text-sm font-medium text-foreground"
                >
                  LinkedIn ↗
                </a>
              </div>
              <a
                href="/resume"
                data-cursor
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-[13px] font-semibold text-primary-foreground"
              >
                Resume
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
