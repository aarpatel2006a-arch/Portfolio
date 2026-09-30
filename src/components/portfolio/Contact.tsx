import {
  ArrowUpRight,
  FileDown,
  Linkedin,
  Mail,
  Phone,
  type LucideIcon,
} from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import { contact } from "@/data/personal";
import { gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

type Channel = {
  icon: LucideIcon;
  label: string;
  value: string;
  href?: string;
  external?: boolean;
};

const channels: Channel[] = [
  {
    icon: Mail,
    label: "Email",
    value: contact.email,
    href: `mailto:${contact.email}`,
  },
  {
    icon: Phone,
    label: "Phone",
    value: contact.phone,
    href: contact.phoneHref,
  },
  {
    icon: Linkedin,
    label: "LinkedIn",
    value: contact.linkedinLabel,
    href: contact.linkedinUrl,
    external: true,
  },
  {
    icon: FileDown,
    label: "Resume",
    value: "Aaryan Patel Resume.pdf",
    href: "/Aaryan-Patel-Resume.pdf",
    external: false,
  },
];

/**
 * Contact — the final statement.
 *
 * A giant LET'S TALK headline whose words drift apart subtly as the section
 * crosses the viewport (scrubbed, fully reversible), then three direct
 * channels — Email, LinkedIn, Resume — as editorial rows. No contact card, no
 * forms: the section closes the story with typography and direct lines.
 */
export function Contact() {
  const statementRef = useRef<HTMLHeadingElement>(null);
  const channelsRef = useRef<HTMLUListElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  // The statement's words spread + settle as the section enters, reversing
  // exactly when the user scrolls back up.
  useLayoutEffect(() => {
    if (prefersReduced) return;
    const el = statementRef.current;
    if (!el) return;
    const words = Array.from(el.querySelectorAll<HTMLElement>("[data-word]"));

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: el,
        start: "top 94%",
        end: "top 46%",
        scrub: 0.6,
        invalidateOnRefresh: true,
      },
    });
    words.forEach((word, i) => {
      tl.fromTo(
        word,
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.8,
          ease: "power4.out",
        },
        i * 0.12,
      );
    });

    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, [prefersReduced]);

  // The channel list assembles row by row, and unwinds in reverse.
  useLayoutEffect(() => {
    if (prefersReduced) return;
    const list = channelsRef.current;
    if (!list) return;

    const items = Array.from(list.children) as HTMLElement[];
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: list,
        start: "top 92%",
        end: "top 58%",
        scrub: 0.5,
        invalidateOnRefresh: true,
      },
    });
    tl.fromTo(
      items,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 1, stagger: 0.1, ease: "power3.out" },
    );

    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, [prefersReduced]);

  return (
    <Section
      id="contact"
      index="10"
      eyebrow="Contact"
      title={undefined}
    >
      {/* ── The final statement ── */}
      <h2
        ref={statementRef}
        className="relative z-10 text-[clamp(3.2rem,11vw,9.5rem)] leading-[0.92] font-bold tracking-[-0.045em] text-foreground uppercase"
      >
        <span className="block overflow-hidden pb-[0.06em]">
          <span data-word className="block will-change-transform">
            Let&apos;s
          </span>
        </span>
        <span className="block overflow-hidden pb-[0.08em]">
          <span data-word className="block will-change-transform">
            talk
            <span className="font-display font-normal normal-case italic tracking-normal text-cool">
              .
            </span>
          </span>
        </span>
      </h2>

      <Reveal delay={0.05}>
        <p className="mt-8 max-w-xl text-[15.5px] leading-relaxed text-ink-soft md:text-[17px]">
          Open to opportunities across Business Analysis, Consulting,
          Operations, Finance, Research, and related roles. Let&apos;s discuss
          how structured thinking and analytical rigor can contribute to your
          team.
        </p>
      </Reveal>

      {/* ── Direct channels ── */}
      <div className="mt-14 md:mt-20">
        <Reveal>
          <p className="eyebrow mb-6 flex items-center gap-3">
            <span className="inline-block h-px w-8 bg-ink/25" aria-hidden="true" />
            Direct
          </p>
        </Reveal>
        <Reveal delay={0.08}>
          <ul ref={channelsRef} className="border-t border-ink/10">
            {channels.map((channel) => {
              const inner = (
                <>
                  <span className="flex min-w-0 items-center gap-5">
                    <span className="w-20 shrink-0 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
                      {channel.label}
                    </span>
                    <span className="flex min-w-0 items-center gap-3">
                      <channel.icon
                        className="h-4 w-4 shrink-0 text-ink/35 transition-colors duration-300 group-hover:text-primary"
                        aria-hidden="true"
                      />
                      <span className="truncate text-[15px] font-medium text-foreground">
                        {channel.value}
                      </span>
                    </span>
                  </span>
                  {channel.href ? (
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-ink/30 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
                      aria-hidden="true"
                    />
                  ) : null}
                </>
              );
              return (
                <li key={channel.label} className="border-b border-ink/10">
                  {channel.href ? (
                    <a
                      href={channel.href}
                      data-cursor
                      {...(channel.external
                        ? { target: "_blank", rel: "noopener noreferrer" }
                        : { download: "Aaryan Patel Resume.pdf" })}
                      className="group flex items-center justify-between gap-4 py-6 transition-colors duration-300 hover:bg-[rgba(36,54,77,0.03)]"
                    >
                      {inner}
                    </a>
                  ) : (
                    <div className="flex items-center justify-between gap-4 py-6">
                      {inner}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </Reveal>
        <Reveal delay={0.12}>
          <p className="mt-6 text-[12.5px] text-ink-muted">
            {contact.location}
          </p>
        </Reveal>
      </div>
    </Section>
  );
}
