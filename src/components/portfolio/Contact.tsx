import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Linkedin,
  Loader2,
  Mail,
  MapPin,
  Phone,
  type LucideIcon,
} from "lucide-react";
import { useRef, useState } from "react";
import { interests, contact, site } from "@/data/personal";
import { submitContact } from "@/lib/contact-api";
import {
  validateContactField,
  validateContactInput,
  type ContactFieldError,
} from "@/lib/validation";
import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

type SubmitState =
  | { status: "idle" | "submitting" | "success" }
  | {
      status: "error";
      kind: "validation" | "server" | "rate_limited" | "network";
      message: string;
      fields?: ContactFieldError;
    };

const CLIENT_MIN_INTERVAL_MS = 30_000;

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
  const [state, setState] = useState<SubmitState>({ status: "idle" });
  const [errors, setErrors] = useState<ContactFieldError>({});
  const [notificationNote, setNotificationNote] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const submittedAtRef = useRef<number | null>(null);

  const validateField = (name: keyof ContactFieldError, value: string) => {
    const error = validateContactField(name, value);
    setErrors((prev) => ({ ...prev, [name]: error }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const raw = {
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      subject: String(data.get("subject") ?? ""),
      message: String(data.get("message") ?? ""),
    };

    // client-side validation (server re-validates everything)
    const check = validateContactInput(raw);
    if (!check.ok) {
      setErrors(check.errors);
      setState({
        status: "error",
        kind: "validation",
        message: "Please review the highlighted fields.",
        fields: check.errors,
      });
      const first = Object.keys(check.errors)[0];
      if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setErrors({});

    // client-side minimum submission interval (belt & braces)
    const now = Date.now();
    if (submittedAtRef.current && now - submittedAtRef.current < CLIENT_MIN_INTERVAL_MS) {
      setState({
        status: "error",
        kind: "rate_limited",
        message: "Please wait a moment before sending another message.",
      });
      return;
    }

    setState({ status: "submitting" });
    setNotificationNote(false);

    const result = await submitContact(check.data, {
      honeypot: String(data.get("company") ?? ""),
    });

    if (result.ok) {
      submittedAtRef.current = Date.now();
      setState({ status: "success" });
      if (result.email === "failed") setNotificationNote(true);
      form.reset();
    } else {
      const kind: Extract<SubmitState, { status: "error" }>["kind"] =
        result.error === "validation" ||
        result.error === "rate_limited" ||
        result.error === "network"
          ? result.error
          : "server";
      setState({
        status: "error",
        kind,
        message: result.message,
        fields: result.fields,
      });
    }
  };

  return (
    <Section
      id="contact"
      eyebrow="Contact · Act 07"
      title={
        <>
          Let's talk about better{" "}
          <span className="font-display font-normal italic text-cool">
            decisions.
          </span>
        </>
      }
    >
      <div className="grid gap-12 md:grid-cols-12 md:gap-8">
        {/* ── Left: invitation + channels ── */}
        <div className="md:col-span-5">
          <Reveal>
            <p className="max-w-md text-[15px] leading-relaxed text-ink-soft">
              Open to opportunities across Business Analysis, Consulting,
              Operations, Finance, Research and related professional roles.
              Whether it's a role, a research question or a problem worth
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

          <Reveal delay={0.16}>
            <ul className="mt-10 space-y-4">
              {channels.map((channel) => {
                const Inner = (
                  <span className="flex items-center gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/80 bg-white/70 text-ink-soft transition-colors duration-300 group-hover:text-primary">
                      <channel.icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
                        {channel.label}
                      </span>
                      <span className="mt-0.5 block text-sm font-medium text-foreground">
                        {channel.value}
                      </span>
                    </span>
                  </span>
                );
                return (
                  <li key={channel.label}>
                    {channel.href ? (
                      <a
                        href={channel.href}
                        data-cursor
                        {...(channel.external
                          ? { target: "_blank", rel: "noopener noreferrer" }
                          : {})}
                        className="group flex items-center justify-between rounded-2xl px-2 py-1.5 transition-colors hover:bg-white/50"
                      >
                        {Inner}
                        <ArrowUpRight
                          className="h-4 w-4 text-ink/25 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                          aria-hidden="true"
                        />
                      </a>
                    ) : (
                      <div className="px-2 py-1.5">{Inner}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </div>

        {/* ── Right: form ── */}
        <div className="md:col-span-7">
          <Reveal delay={0.08}>
            <div className="glass rounded-3xl p-7 sm:p-9">
              {state.status === "success" ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="flex min-h-[380px] flex-col items-center justify-center text-center"
                  role="status"
                >
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.15, type: "spring", stiffness: 220, damping: 16 }}
                    className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10"
                  >
                    <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" aria-hidden="true">
                      <motion.path
                        d="M5 12.5l4.5 4.5L19 7.5"
                        stroke="var(--color-primary)"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ delay: 0.3, duration: 0.45, ease: "easeOut" }}
                      />
                    </svg>
                  </motion.span>
                  <h3 className="mt-6 text-2xl font-semibold tracking-tight text-foreground">
                    Message received.
                  </h3>
                  <p className="mt-2 max-w-sm text-[15px] leading-relaxed text-ink-muted">
                    Thanks for reaching out — {site.firstName} will get back to
                    you as soon as possible.
                  </p>
                  {notificationNote && (
                    <p className="mt-4 max-w-sm text-[12.5px] leading-relaxed text-amber-600">
                      Your message is safely stored. The notification delivery
                      hit a snag, so if you don't hear back soon, please reach
                      out directly by email.
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => setState({ status: "idle" })}
                    className="link-underline mt-8 text-sm font-semibold text-primary"
                  >
                    Send another message
                  </button>
                </motion.div>
              ) : (
                <form
                  ref={formRef}
                  onSubmit={handleSubmit}
                  noValidate
                  aria-label="Contact form"
                >
                  {/* honeypot — hidden from humans, filled by bots */}
                  <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
                    <label htmlFor="contact-company">Company</label>
                    <input
                      id="contact-company"
                      name="company"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                    />
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="eyebrow mb-2 block">
                        Name
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        placeholder="Your name"
                        disabled={state.status === "submitting"}
                        onChange={(e) => validateField("name", e.target.value)}
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? "contact-name-error" : undefined}
                        className={cn(fieldClass, errors.name && "border-red-400/70 focus:outline-red-400")}
                      />
                      {errors.name && <FieldError id="contact-name-error">{errors.name}</FieldError>}
                    </div>
                    <div>
                      <label htmlFor="contact-email" className="eyebrow mb-2 block">
                        Email
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        disabled={state.status === "submitting"}
                        onChange={(e) => validateField("email", e.target.value)}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? "contact-email-error" : undefined}
                        className={cn(fieldClass, errors.email && "border-red-400/70 focus:outline-red-400")}
                      />
                      {errors.email && <FieldError id="contact-email-error">{errors.email}</FieldError>}
                    </div>
                  </div>

                  <div className="mt-5">
                    <label htmlFor="contact-subject" className="eyebrow mb-2 block">
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      name="subject"
                      type="text"
                      placeholder="What is this about?"
                      disabled={state.status === "submitting"}
                      onChange={(e) => validateField("subject", e.target.value)}
                      aria-invalid={Boolean(errors.subject)}
                      aria-describedby={errors.subject ? "contact-subject-error" : undefined}
                      className={cn(fieldClass, errors.subject && "border-red-400/70 focus:outline-red-400")}
                    />
                    {errors.subject && <FieldError id="contact-subject-error">{errors.subject}</FieldError>}
                  </div>

                  <div className="mt-5">
                    <label htmlFor="contact-message" className="eyebrow mb-2 block">
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={5}
                      placeholder="Tell me about the role, the research, or the problem."
                      disabled={state.status === "submitting"}
                      onChange={(e) => validateField("message", e.target.value)}
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? "contact-message-error" : undefined}
                      className={cn(fieldClass, "resize-none", errors.message && "border-red-400/70 focus:outline-red-400")}
                    />
                    {errors.message && <FieldError id="contact-message-error">{errors.message}</FieldError>}
                  </div>

                  {/* status messages */}
                  <div aria-live="polite" className="mt-5 min-h-[1.5rem]">
                    {state.status === "error" && (
                      <p
                        role="alert"
                        className={cn(
                          "rounded-xl px-4 py-3 text-[13px] leading-relaxed",
                          state.kind === "validation" && "bg-red-50 text-red-700",
                          state.kind === "rate_limited" && "bg-amber-50 text-amber-700",
                          (state.kind === "server" || state.kind === "network") &&
                            "bg-slate-100 text-ink-soft",
                        )}
                      >
                        {state.message}
                      </p>
                    )}
                  </div>

                  <div className="mt-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-[11.5px] leading-relaxed text-ink-muted">
                      Messages are validated, rate-limited and stored securely.
                      No data is shared with third parties.
                    </p>
                    <button
                      type="submit"
                      disabled={state.status === "submitting"}
                      className="group inline-flex items-center gap-2 rounded-full bg-foreground px-7 py-3.5 text-sm font-semibold text-background transition-all duration-300 hover:bg-primary hover:shadow-[0_14px_40px_-14px_rgba(37,99,235,0.7)] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {state.status === "submitting" ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Sending…
                        </>
                      ) : (
                        <>
                          Send message
                          <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </Section>
  );
}

const fieldClass =
  "w-full rounded-xl border border-ink/12 bg-white/70 px-4 py-3 text-[14px] text-foreground placeholder:text-ink-muted/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] backdrop-blur-md transition-all duration-200 focus:border-primary/50 focus:bg-white/90 focus:outline-none focus:ring-2 focus:ring-primary/25 disabled:opacity-60";

function FieldError({ id, children }: { id: string; children: string }) {
  return (
    <p id={id} className="mt-1.5 text-[12px] font-medium text-red-600">
      {children}
    </p>
  );
}
