import { useLayoutEffect, useRef } from "react";
import { skillClusters, type SkillCluster } from "@/data/skills";
import { gsap } from "@/lib/gsap";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

/** Enterprise platforms — the tools cluster, for the editorial tools index. */
const TOOLS = ["Excel", "SAP ERP", "SAP S/4HANA Cloud", "SAP Business AI", "PowerPoint", "Google Workspace", "Data Management Systems"] as const;

function Row({ cluster }: { cluster: SkillCluster }) {
  const rowRef = useRef<HTMLDivElement>(null);

  // A thin line draws under each capability as it is read — scrubbed, so it
  // retracts on the way back up.
  useLayoutEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const line = row.querySelector("[data-row-line]");
    if (!line) return;
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: row,
        start: "top 88%",
        end: "top 58%",
        scrub: 0.5,
        invalidateOnRefresh: true,
      },
    });
    tl.fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: 1, ease: "power2.out" });
    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, []);

  return (
    <div
      ref={rowRef}
      data-expert-row={cluster.index}
      className="expertise-row group relative py-10 md:py-12"
    >
      <div className="flex items-start justify-between gap-6">
        <div className="flex items-start gap-5">
          <span
            aria-hidden="true"
            className="expertise-row-index font-display text-[1.5rem] leading-none text-bronze/60"
          >
            {cluster.index}
          </span>
          <div>
            <h3 className="expertise-row-title text-xl font-bold tracking-tight text-foreground md:text-2xl">
              {cluster.label}
            </h3>
            <p className="mt-2.5 max-w-md text-[14px] leading-relaxed text-ink-muted">
              {cluster.description}
            </p>
          </div>
        </div>
        <ArrowGlyph />
      </div>
      <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2.5">
        {cluster.skills.map((skill) => (
          <li
            key={skill}
            className="expertise-chip cursor-default text-[13px] font-medium text-ink-soft transition-colors duration-300 hover:text-foreground"
          >
            <span className="link-underline">{skill}</span>
          </li>
        ))}
      </ul>
      {/* the thin line that draws beneath each capability */}
      <div
        data-row-line
        aria-hidden="true"
        className="mt-10 h-px w-full origin-left bg-ink/10"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}

/** Small arrow that appears on row hover — kept minimal, no icon font. */
function ArrowGlyph() {
  return (
    <span
      aria-hidden="true"
      className="expertise-row-arrow mt-1 shrink-0 text-bronze"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M3 13 13 3M13 3H5.5M13 3v7.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

/** The tools index — typographic, interface-native, no screenshots. */
function ToolsIndex() {
  const gridRef = useRef<HTMLUListElement>(null);

  // Staggered reveal of the tools, scrubbed so it reverses on scroll-back.
  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const items = Array.from(grid.children) as HTMLElement[];
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: grid,
        start: "top 90%",
        end: "top 55%",
        scrub: 0.5,
        invalidateOnRefresh: true,
      },
    });
    tl.fromTo(
      items,
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: "power3.out" },
    );
    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, []);

  return (
    <div className="mt-20 md:mt-28">
      <Reveal>
        <p className="eyebrow mb-10 flex items-center gap-3">
          <span className="inline-block h-px w-8 bg-ink/25" aria-hidden="true" />
          Tools
        </p>
      </Reveal>
      <ul
        ref={gridRef}
        className="grid grid-cols-2 gap-px overflow-hidden border border-ink/10 bg-ink/10 sm:grid-cols-3 lg:grid-cols-4"
        aria-label="Tools"
      >
        {TOOLS.map((tool, i) => (
          <li
            key={tool}
            className="tool-cell group relative bg-background p-5 sm:p-6"
          >
            {/* spreadsheet-cell tick — interface-native mark */}
            <span
              aria-hidden="true"
              className="font-display text-[12px] italic leading-none text-bronze/50"
            >
              {String(i + 1).padStart(2, "0")}
            </span>
            <p className="mt-4 text-[14.5px] font-semibold leading-snug tracking-tight text-foreground transition-transform duration-300 group-hover:translate-x-0.5">
              {tool}
            </p>
            {/* cell rule — a quiet hairline that fills on hover */}
            <div
              aria-hidden="true"
              className="tool-cell-rule mt-4 h-px w-full origin-left"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Capability — an editorial index, not a scorecard.
 *
 * No progress bars, no invented percentages: each cluster is a numbered
 * editorial entry with its capabilities set in a readable run. A thin line
 * draws beneath every row as it is read (and retracts on the way back up),
 * hover choreography is handled in CSS, and the Tools close the section as a
 * typographic grid of spreadsheet-like cells. Everything is real DOM text —
 * readable without hover, JS or motion.
 */
export function Skills() {
  return (
    <Section
      id="skills"
      index="05"
      eyebrow="Capability"
      title={
        <>
          A professional{" "}
          <span className="font-display font-normal italic text-cool">
            toolkit.
          </span>
        </>
      }
      intro="Business analysis, financial literacy, enterprise systems, and the professional skills that power effective decision-making — presented as an editorial capability index."
    >
      <div className="expertise-area border-t border-ink/10">
        {skillClusters.map((cluster) => (
          <Row key={cluster.id} cluster={cluster} />
        ))}
      </div>

      <ToolsIndex />
    </Section>
  );
}
