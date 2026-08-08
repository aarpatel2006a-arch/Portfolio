import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { site } from "@/data/personal";
import { primaryNav } from "@/data/navigation";
import { cn } from "@/lib/utils";
import { scrollToSection } from "@/lib/scroll";
import { Portrait } from "./Portrait";

const sectionIds = primaryNav.map((n) => n.href.slice(1));

function scrollTo(href: string) {
  if (href === "#home") {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  scrollToSection(href);
}

export function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("home");
  const [open, setOpen] = useState(false);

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

  const go = (href: string) => {
    setOpen(false);
    // wait for the menu to close before scrolling on mobile
    window.setTimeout(() => scrollTo(href), open ? 250 : 0);
  };

  return (
    <header className="no-print fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-5 sm:pt-4">
      <div
        className={cn(
          "glass mx-auto flex h-14 max-w-[1120px] items-center justify-between rounded-2xl px-3 pl-4 transition-shadow duration-300 sm:px-4",
          scrolled && "shadow-[0_18px_50px_-18px_rgba(23,37,84,0.28)]",
        )}
      >
        {/* Brand */}
        <a
          href="#home"
          data-cursor
          onClick={(e) => {
            e.preventDefault();
            go("#home");
          }}
          className="group flex items-center gap-3 rounded-lg"
          aria-label={`${site.name} — home`}
        >
          <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg border border-white/70 bg-white/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] transition-transform duration-300 group-hover:scale-105">
            <Portrait className="text-sm" />
          </span>
          <span className="hidden text-sm font-semibold tracking-tight text-foreground sm:block">
            {site.name}
          </span>
        </a>

        {/* Desktop links */}
        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-0.5">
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
                    "link-underline rounded-md px-3 py-2 text-[13px] font-medium transition-colors duration-200",
                    active === item.id
                      ? "text-primary"
                      : "text-ink-soft hover:text-foreground",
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
            href="#contact"
            data-cursor
            onClick={(e) => {
              e.preventDefault();
              go("#contact");
            }}
            className="group hidden items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-[13px] font-semibold text-background transition-all duration-300 hover:bg-primary hover:shadow-[0_10px_30px_-10px_rgba(37,99,235,0.55)] sm:inline-flex"
          >
            Let's Talk
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/70 bg-white/60 text-foreground transition-colors hover:bg-white/90 lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Mobile"
            className="glass mx-auto mt-2 max-w-[1120px] rounded-2xl p-3 lg:hidden"
          >
            <ul className="flex flex-col">
              {primaryNav.map((item, i) => (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * i, duration: 0.3 }}
                >
                  <a
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      go(item.href);
                    }}
                    className={cn(
                      "flex items-center justify-between rounded-xl px-4 py-3 text-base font-medium transition-colors",
                      active === item.id
                        ? "bg-white/70 text-primary"
                        : "text-ink-soft hover:bg-white/60 hover:text-foreground",
                    )}
                  >
                    {item.label}
                    <span className="text-xs text-ink-muted">0{i + 1}</span>
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
