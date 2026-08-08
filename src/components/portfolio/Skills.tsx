import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { useState } from "react";
import { skillClusters } from "@/data/skills";
import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

export function Skills() {
  const [openId, setOpenId] = useState<string | null>(skillClusters[0].id);

  return (
    <Section
      id="skills"
      eyebrow="Capability · Act 05"
      title={
        <>
          A capability{" "}
          <span className="font-display font-normal italic text-cool">
            ecosystem.
          </span>
        </>
      }
      intro="Skills are presented as capability clusters — not percentages. Because a real professional doesn't measure themselves with a progress bar."
    >
      <div className="grid gap-5 md:grid-cols-2">
        {skillClusters.map((cluster, i) => {
          const open = openId === cluster.id;
          return (
            <Reveal key={cluster.id} delay={i * 0.05}>
              <div
                className={cn(
                  "glass rounded-3xl transition-all duration-300",
                  open && "glass-hover shadow-[0_28px_70px_-28px_rgba(23,37,84,0.25)]",
                )}
              >
                <h3 className="sr-only">{cluster.label}</h3>
                <button
                  type="button"
                  onClick={() => setOpenId(open ? null : cluster.id)}
                  aria-expanded={open}
                  aria-controls={`skills-panel-${cluster.id}`}
                  className="flex w-full items-center justify-between gap-4 rounded-3xl p-6 text-left sm:p-7"
                >
                  <span className="flex items-center gap-4">
                    <span className="font-display text-3xl italic leading-none text-primary/70">
                      {cluster.index}
                    </span>
                    <span>
                      <span className="block text-lg font-semibold tracking-tight text-foreground">
                        {cluster.label}
                      </span>
                      <span className="mt-0.5 block text-[12.5px] text-ink-muted">
                        {cluster.skills.length} capabilities
                      </span>
                    </span>
                  </span>
                  <span
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-ink/12 bg-white/60 transition-transform duration-300",
                      open && "rotate-45 border-primary/30 bg-primary/10 text-primary",
                    )}
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      id={`skills-panel-${cluster.id}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-7 sm:px-7">
                        <p className="mb-5 text-[13.5px] leading-relaxed text-ink-muted">
                          {cluster.description}
                        </p>
                        <ul className="flex flex-wrap gap-2.5">
                          {cluster.skills.map((skill) => (
                            <li
                              key={skill}
                              data-cursor
                              className="glass-chip cursor-default rounded-full px-4 py-2 text-[13px] font-medium text-ink-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:text-primary"
                            >
                              {skill}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
