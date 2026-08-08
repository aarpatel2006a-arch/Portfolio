import { ArrowUp, Linkedin, Lock, Mail } from "lucide-react";
import { contact, site } from "@/data/personal";
import { footerNav } from "@/data/navigation";
import { scrollToSection } from "@/lib/scroll";
import { Portrait } from "./Portrait";

export function Footer() {
  return (
    <footer className="relative border-t border-ink/8 pb-10 pt-16">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          {/* Identity */}
          <div>
            <a
              href="#home"
              data-cursor
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("#home");
              }}
              className="inline-flex items-center gap-3"
            >
              <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-white/70 bg-white/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
                <Portrait className="text-base" />
              </span>
              <span>
                <span className="block text-sm font-semibold tracking-tight text-foreground">
                  {site.name}
                </span>
                <span className="block text-[12px] text-ink-muted">
                  {site.positioning}
                </span>
              </span>
            </a>
          </div>

          {/* Navigation mirror */}
          <nav aria-label="Footer">
            <ul className="grid grid-cols-2 gap-x-10 gap-y-2.5 sm:grid-cols-3 md:grid-cols-2">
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
                    className="link-underline text-[13px] font-medium text-ink-soft transition-colors hover:text-primary"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div className="space-y-2.5">
            <a
              href={contact.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor
              className="flex items-center gap-2 text-[13px] font-medium text-ink-soft transition-colors hover:text-primary"
            >
              <Linkedin className="h-3.5 w-3.5" aria-hidden="true" />
              LinkedIn
            </a>
            <a
              href={`mailto:${contact.email}`}
              data-cursor
              className="flex items-center gap-2 text-[13px] font-medium text-ink-soft transition-colors hover:text-primary"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              {contact.email}
            </a>
            <p className="flex items-center gap-2 text-[13px] text-ink-muted">
              <span aria-hidden="true">📍</span>
              {contact.location}
            </p>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-ink/8 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12px] text-ink-muted">
            © {new Date().getFullYear()} {site.name}. All rights reserved.
          </p>
          <p className="text-[12px] text-ink-muted">
            Research → Analysis → Strategy → Execution
          </p>
          <div className="flex items-center gap-5">
            <a
              href="/dashboard"
              data-cursor
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-ink-muted transition-colors hover:text-primary"
            >
              <Lock className="h-3 w-3" aria-hidden="true" />
              Inbox
            </a>
            <button
              type="button"
              data-cursor
              onClick={() => scrollToSection("#home")}
              className="group inline-flex items-center gap-2 text-[12px] font-semibold text-ink-soft transition-colors hover:text-primary"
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
