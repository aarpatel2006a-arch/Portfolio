import { ArrowUpRight, BadgeCheck } from "lucide-react";
import { useState } from "react";
import { credentials, type Credential } from "@/data/credentials";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

const typeTone: Record<Credential["type"], string> = {
  Program: "bg-primary/10 text-primary",
  Simulation: "bg-indigo-500/10 text-indigo-600",
  Credential: "bg-sky-500/10 text-sky-600",
};

export function Credentials() {
  const [selected, setSelected] = useState<Credential | null>(null);

  return (
    <Section
      id="credentials"
      eyebrow="Credentials · Act 06"
      title={
        <>
          Credentials that extend the{" "}
          <span className="font-display font-normal italic text-cool">
            foundation.
          </span>
        </>
      }
      intro="Programs, simulations and credentials from McKinsey.org, Goldman Sachs, Siemens Mobility and SAP — labelled exactly as they are."
    >
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {credentials.map((credential, i) => (
          <Reveal key={credential.id} delay={(i % 3) * 0.06}>
            <li className="h-full">
              <button
                type="button"
                data-cursor
                onClick={() => setSelected(credential)}
                aria-haspopup="dialog"
                className={cn(
                  "glass glass-hover group relative h-full w-full overflow-hidden rounded-3xl p-6 text-left sm:p-7",
                  credential.featured && "sm:col-span-1",
                )}
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                />
                <div className="flex items-start justify-between gap-3">
                  <span className="eyebrow">{credential.provider}</span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-ink-muted transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
                    aria-hidden="true"
                  />
                </div>

                <h3 className="mt-5 text-lg font-semibold leading-snug tracking-tight text-foreground">
                  {credential.title}
                </h3>

                <p className="mt-3 line-clamp-3 text-[13.5px] leading-relaxed text-ink-muted">
                  {credential.description}
                </p>

                <div className="mt-6 flex items-center justify-between border-t border-ink/8 pt-5">
                  <span
                    className={cn(
                      "rounded-full px-3 py-1 text-[11px] font-semibold",
                      typeTone[credential.type],
                    )}
                  >
                    {credential.type}
                  </span>
                  <span className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                    <BadgeCheck className="h-3.5 w-3.5 text-primary/70" aria-hidden="true" />
                    Details
                  </span>
                </div>
              </button>
            </li>
          </Reveal>
        ))}

        {/* editorial note tile */}
        <Reveal delay={0.12}>
          <li className="h-full">
            <div className="glass-soft flex h-full min-h-[220px] flex-col justify-between rounded-3xl border-dashed p-6 sm:p-7">
              <p className="font-display text-2xl italic leading-snug text-ink-soft">
                "Credentials are proof of curiosity — not a substitute for the work."
              </p>
              <p className="mt-6 text-[12.5px] leading-relaxed text-ink-muted">
                Verification links will appear here when they are available.
                Nothing on this page is invented.
              </p>
            </div>
          </li>
        </Reveal>
      </ul>

      {/* Detail dialog */}
      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="glass border-white/70 sm:max-w-md">
          {selected && (
            <>
              <DialogHeader>
                <div className="mb-2 flex items-center gap-3">
                  <span
                    className={cn(
                      "rounded-full px-3 py-1 text-[11px] font-semibold",
                      typeTone[selected.type],
                    )}
                  >
                    {selected.type}
                  </span>
                  <span className="text-xs font-medium text-ink-muted">
                    {selected.provider}
                  </span>
                </div>
                <DialogTitle className="text-xl tracking-tight">
                  {selected.title}
                </DialogTitle>
                <DialogDescription className="pt-3 text-[14px] leading-relaxed text-ink-soft">
                  {selected.description}
                </DialogDescription>
              </DialogHeader>
              <p className="rounded-xl border border-ink/8 bg-white/50 px-4 py-3 text-[12.5px] leading-relaxed text-ink-muted">
                This {selected.type.toLowerCase()} is listed exactly as it was
                earned. A verification link will be added if one becomes
                available.
              </p>
            </>
          )}
        </DialogContent>
      </Dialog>
    </Section>
  );
}
