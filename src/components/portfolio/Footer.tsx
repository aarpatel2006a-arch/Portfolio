import { useLayoutEffect, useRef } from "react";
import { ArrowUp, Linkedin, Lock, Mail } from "lucide-react";
import { contact, site } from "@/data/personal";
import { footerNav } from "@/data/navigation";
import { gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { scrollToSection } from "@/lib/scroll";
import { Portrait } from "./Portrait";

export function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  // Cinematic staged reveal: identity, index, contact, bottom bar —
  // each group rises with a slight stagger and horizontal offset
  useLayoutEffect(() => {
    const footer = footerRef.current;
    if (!footer || prefersReduced) return;

    const ctx = gsap.context(() => {
      const groups = footer.querySelectorAll("[data-footer-group]");
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: footer,
          start: "top 88%",
          once: true,
        },
      });

      // Horizontal rule draws first
      tl.fromTo(
        footer.querySelector(".footer-rule"),
        { scaleX: 0 },
        { scaleX: 1, duration: 0.6, ease: "power3.inOut" },
        0,
      );

      // Groups stagger in with subtle horizontal movement
      groups.forEach((group, i) => {
        const xStart = i % 2 === 0 ? -16 : 16;
        tl.fromTo(
          group,
          { opacity: 0, y: 22, x: xStart },
          { opacity: 1, y: 0, x: 0, duration: 0.8, ease: "power3.out" },
          0.15 + i * 0.08,
        );
      });
    }, footer);

    return () => ctx.revert();
  }, [prefersReduced]);

  return (
    <footer ref={footerRef} className="relative border-t border-ink/10 pb-10 pt-20">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <div className="grid gap-12 md:grid-cols-12 md:gap-8">
          {/* Identity */}
          <div data-footer-group className="md:col-span-6">
            <a
              href="#home"
              data-cursor
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("#home");
              }}
              className="inline-flex items-center gap-3"
            >
              <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-ink/15 bg-card">
                <Portrait className="text-base" />
              </span>
              <span>
                <span className="block text-[15px] font-bold tracking-tight text-foreground">
                  {site.name}
                </span>
                <span className="block text-[12px] text-ink-muted">
                  {site.positioning}
                </span>
              </span>
            </a>
            <p className="mt-6 max-w-sm text-[13.5px] leading-relaxed text-ink-muted">
              Premium digital experiences — website development, frontend
              engineering, UI/UX implementation, and interactive portfolios.
              Every project ships with precision.
            </p>
          </div>

          {/* Navigation mirror */}
          <nav data-footer-group aria-label="Footer" className="md:col-span-3">
            <p className="eyebrow mb-5">Index</p>
            <ul className="space-y-2.5">
              {footerNav.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    data-cursor
                    onClick={(e) => {
                      if (item.href.startsWith("#")) {
                        e.preventDefault();
                        scrollToSection(item.href);
                      }
                    }}
                    className="link-underline text-[13px] font-medium text-ink-soft transition-colors hover:text-foreground"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div data-footer-group className="md:col-span-3">
            <p className="eyebrow mb-5">Contact</p>
            <ul className="space-y-2.5">
              <li>
                <a
                  href={contact.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor
                  className="link-underline flex items-center gap-2 text-[13px] font-medium text-ink-soft transition-colors hover:text-foreground"
                >
                  <Linkedin className="h-3.5 w-3.5" aria-hidden="true" />
                  LinkedIn
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${contact.email}`}
                  data-cursor
                  className="link-underline flex items-center gap-2 text-[13px] font-medium text-ink-soft transition-colors hover:text-foreground"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  {contact.email}
                </a>
              </li>
              <li className="flex items-center gap-2 text-[13px] text-ink-muted">
                <span aria-hidden="true">📍</span>
                {contact.location}
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-rule mx-auto my-0 h-px w-full origin-left bg-ink/10" aria-hidden="true" />
        <div data-footer-group className="mt-10 flex flex-col gap-4 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12px] text-ink-muted">
            © {new Date().getFullYear()} {site.name}. All rights reserved.
          </p>
          <p className="font-display text-[15px] italic text-ink-muted">
            Design → Develop → Deploy → Deliver
          </p>
          <div className="flex items-center gap-5">
            <a
              href="/dashboard"
              data-cursor
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-ink-muted transition-colors hover:text-foreground"
            >
              <Lock className="h-3 w-3" aria-hidden="true" />
              Inbox
            </a>
            <button
              type="button"
              data-cursor
              onClick={() => scrollToSection("#home")}
              className="group inline-flex items-center gap-2 text-[12px] font-semibold text-ink-soft transition-colors hover:text-foreground"
            >
              Back to top
              <ArrowUp className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
