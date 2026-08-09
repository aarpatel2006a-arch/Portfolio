import {
  ArrowUpRight,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  type LucideIcon,
} from "lucide-react";
import { contact, interests } from "@/data/personal";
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
        <div className="md:col-span-5">
          <Reveal>
            <p className="max-w-md text-[15px] leading-relaxed text-ink-soft">
              Open to opportunities across Business Analysis, Consulting,
              Operations, Finance, Research and related professional roles.
              Whether it&apos;s a role, a research question or a problem worth
              structuring — the inbox is open.
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            <ul className="mt-7 flex flex-wrap gap-2.5">
              {interests.map((interest) => (
                <li
                  key={interest}
                  className="glass-chip rounded-full px-4 py-2 text-[12.5px] font-medium text-ink-soft"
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
            <ul className="grid gap-4 sm:grid-cols-2">
              {channels.map((channel) => {
                const inner = (
                  <>
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/80 bg-white/70 text-ink-soft transition-colors duration-300 group-hover:text-primary">
                      <channel.icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
                        {channel.label}
                      </span>
                      <span className="mt-1 block truncate text-sm font-medium text-foreground">
                        {channel.value}
                      </span>
                    </span>
                    {channel.href && (
                      <ArrowUpRight
                        className="h-4 w-4 shrink-0 self-center text-ink/25 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
                        aria-hidden="true"
                      />
                    )}
                  </>
                );
                return (
                  <li key={channel.label} className="h-full">
                    {channel.href ? (
                      <a
                        href={channel.href}
                        data-cursor
                        {...(channel.external
                          ? { target: "_blank", rel: "noopener noreferrer" }
                          : {})}
                        className="glass glass-hover group flex h-full items-center gap-4 rounded-3xl p-6"
                      >
                        {inner}
                      </a>
                    ) : (
                      <div className="glass flex h-full items-center gap-4 rounded-3xl p-6">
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
