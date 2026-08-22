import {
  ArrowUpRight,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  type LucideIcon,
} from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import { contact, interests } from "@/data/personal";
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
    icon: MapPin,
    label: "Location",
    value: contact.location,
  },
];

export function Contact() {
  const channelsRef = useRef<HTMLUListElement>(null);
  const headingAreaRef = useRef<HTMLDivElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  // Cinematic heading area reveal — clip-path mask expands to show the invitation
  useLayoutEffect(() => {
    if (prefersReduced) return;
    const area = headingAreaRef.current;
    if (!area) return;

    const tween = gsap.fromTo(
      area,
      { clipPath: "inset(0% 0% 30% 0%)", opacity: 0, y: 20 },
      {
        clipPath: "inset(0% 0% 0% 0%)",
        opacity: 1,
        y: 0,
        duration: 1.1,
        ease: "power4.out",
        scrollTrigger: {
          trigger: area,
          start: "top 85%",
          once: true,
        },
      },
    );

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [prefersReduced]);

  // Cinematic contact channel reveal: each channel slides up
  // with staggered timing and blur-to-sharp
  useLayoutEffect(() => {
    if (prefersReduced) return;
    const list = channelsRef.current;
    if (!list) return;

    const items = Array.from(list.children) as HTMLElement[];
    const tween = gsap.fromTo(
      items,
      { opacity: 0, y: 22, filter: "blur(3px)" },
      {
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        duration: 0.7,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: list,
          start: "top 85%",
          once: true,
        },
      },
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [prefersReduced]);

  return (
    <Section
      id="contact"
      eyebrow="Contact"
      title={
        <>
          Let&apos;s talk about better{" "}
          <span className="font-display font-normal italic text-cool">
            decisions.
          </span>
        </>
      }
    >
      <div className="grid gap-12 md:grid-cols-12 md:gap-8">
        {/* ── Left: invitation ── */}
        <div ref={headingAreaRef} className="md:col-span-5">
          <Reveal clip>
            <p className="max-w-md text-[15px] leading-relaxed text-ink-soft">
              Open to opportunities across Business Analysis, Consulting,
              Operations, Finance, Research and related professional roles.
              Whether it&apos;s a role, a research question or a problem worth
              structuring — the inbox is open.
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
              {interests.map((interest) => (
                <li
                  key={interest}
                  className="link-underline cursor-default text-[12.5px] font-medium text-ink-soft"
                >
                  {interest}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        {/* ── Right: direct contact channels ── */}
        <div className="md:col-span-7">
          <Reveal delay={0.08}>
            <ul ref={channelsRef} className="border-t border-ink/10">
              {channels.map((channel) => {
                const inner = (
                  <>
                    <span className="flex min-w-0 items-center gap-5">
                      <span className="w-24 shrink-0 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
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
                          : {})}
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
        </div>
      </div>
    </Section>
  );
}
