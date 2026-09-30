import { useLayoutEffect, useRef } from "react";
import { skillClusters, toolLinks, type SkillCluster } from "@/data/skills";
import { gsap } from "@/lib/gsap";
import { useMediaQuery } from "@/hooks/use-media-query";
import { CapabilityMap } from "./TileArtwork";
import { TileVisual } from "./TileVisual";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

/** Small arrow that appears on row hover — kept minimal, inline SVG. */
function ArrowGlyph() {
  return (
    <span
      aria-hidden="true"
      className="expertise-row-arrow mt-1 shrink-0 text-bronze"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="M3 13 13 3M13 3H5.5M13 3v7.5"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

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

/* ── Interface-native tool fragments ────────────────────────────────────────
   Small SVG systems that evoke what each tool IS — a spreadsheet grid, an
   ERP module map, a slide — without ever using an image. Decorative only
   (aria-hidden); the tool name is always the primary content. */

function SpreadsheetFragment() {
  return (
    <svg viewBox="0 0 72 44" className="h-11 w-[72px]" aria-hidden="true">
      <rect x="1" y="1" width="70" height="42" rx="2" className="tool-frag-frame" />
      <path d="M1 12h70M1 23h70M1 34h70M25 1v42M49 1v42" className="tool-frag-line" />
      <rect x="2.5" y="13.5" width="21" height="8" className="tool-frag-cell-active" />
      <path d="M4 27h18M4 29.5h12" className="tool-frag-data" />
      <path d="M52 38l8-8m0 0h-5.5M60 30v5.5" className="tool-frag-data" />
    </svg>
  );
}

function ErpModuleFragment() {
  return (
    <svg viewBox="0 0 72 44" className="h-11 w-[72px]" aria-hidden="true">
      <rect x="1" y="1" width="70" height="42" rx="2" className="tool-frag-frame" />
      <rect x="8" y="8" width="24" height="12" rx="1.5" className="tool-frag-module" />
      <rect x="40" y="8" width="24" height="12" rx="1.5" className="tool-frag-module" />
      <rect x="8" y="26" width="24" height="12" rx="1.5" className="tool-frag-module" />
      <rect x="40" y="26" width="24" height="12" rx="1.5" className="tool-frag-module" />
      <path d="M32 14h8M20 20v6M52 20v6" className="tool-frag-link" />
    </svg>
  );
}

function CloudFragment() {
  return (
    <svg viewBox="0 0 72 44" className="h-11 w-[72px]" aria-hidden="true">
      <rect x="1" y="1" width="70" height="42" rx="2" className="tool-frag-frame" />
      <path
        d="M24 28a7 7 0 1 1 1.6-13.8 9 9 0 0 1 17.2 2.3A6 6 0 0 1 46 28H24z"
        className="tool-frag-module"
      />
      <path d="M36 30v8m0-8-3.5 3.5M36 30l3.5 3.5" className="tool-frag-link" />
    </svg>
  );
}

function AiFragment() {
  return (
    <svg viewBox="0 0 72 44" className="h-11 w-[72px]" aria-hidden="true">
      <rect x="1" y="1" width="70" height="42" rx="2" className="tool-frag-frame" />
      <circle cx="36" cy="22" r="5" className="tool-frag-module" />
      <circle cx="14" cy="10" r="2.5" className="tool-frag-node" />
      <circle cx="58" cy="10" r="2.5" className="tool-frag-node" />
      <circle cx="14" cy="34" r="2.5" className="tool-frag-node" />
      <circle cx="58" cy="34" r="2.5" className="tool-frag-node" />
      <path d="M16.5 12 31 19m24.5-7L41 19M16.5 32 31 25m24.5 7L41 25" className="tool-frag-link" />
    </svg>
  );
}

function SlideFragment() {
  return (
    <svg viewBox="0 0 72 44" className="h-11 w-[72px]" aria-hidden="true">
      <rect x="1" y="1" width="70" height="42" rx="2" className="tool-frag-frame" />
      <rect x="9" y="9" width="34" height="5" rx="1" className="tool-frag-module" />
      <rect x="9" y="18" width="24" height="3.5" rx="1" className="tool-frag-cell-active" />
      <rect x="9" y="24" width="28" height="3.5" rx="1" className="tool-frag-cell" />
      <rect x="46" y="18" width="17" height="18" rx="1.5" className="tool-frag-cell" />
      <path d="M49 32l4.5-5 4 4.5 3-3.5 2.5 3" className="tool-frag-data" />
    </svg>
  );
}

function WorkspaceFragment() {
  return (
    <svg viewBox="0 0 72 44" className="h-11 w-[72px]" aria-hidden="true">
      <rect x="1" y="1" width="70" height="42" rx="2" className="tool-frag-frame" />
      <circle cx="18" cy="14" r="5" className="tool-frag-module" />
      <circle cx="36" cy="14" r="5" className="tool-frag-cell-active" />
      <circle cx="54" cy="14" r="5" className="tool-frag-module" />
      <path d="M14 34h44M14 28h30" className="tool-frag-data" />
    </svg>
  );
}

function DataFragment() {
  return (
    <svg viewBox="0 0 72 44" className="h-11 w-[72px]" aria-hidden="true">
      <rect x="1" y="1" width="70" height="42" rx="2" className="tool-frag-frame" />
      <ellipse cx="36" cy="10" rx="20" ry="5" className="tool-frag-module" />
      <path d="M16 10v22c0 2.8 9 5 20 5s20-2.2 20-5V10" className="tool-frag-line" />
      <path d="M16 21c0 2.8 9 5 20 5s20-2.2 20-5" className="tool-frag-line" />
    </svg>
  );
}

const FRAGMENTS: Record<string, () => React.ReactElement> = {
  excel: SpreadsheetFragment,
  sap: ErpModuleFragment,
  cloud: CloudFragment,
  ai: AiFragment,
  slides: SlideFragment,
  workspace: WorkspaceFragment,
  data: DataFragment,
};

/** The tools index — typographic, interface-native, no screenshots. */
function ToolsIndex() {
  const gridRef = useRef<HTMLUListElement>(null);
  const showMap = useMediaQuery("(min-width: 1024px)");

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

  const tools: Array<{ name: string; frag: keyof typeof FRAGMENTS }> = [
    { name: "Excel", frag: "excel" },
    { name: "SAP ERP", frag: "sap" },
    { name: "SAP S/4HANA Cloud", frag: "cloud" },
    { name: "SAP Business AI", frag: "ai" },
    { name: "PowerPoint", frag: "slides" },
    { name: "Google Workspace", frag: "workspace" },
    { name: "Data Management Systems", frag: "data" },
  ];

  return (
    <div className="mt-20 md:mt-28">
      <Reveal>
        <p className="eyebrow mb-10 flex items-center gap-3">
          <span className="inline-block h-px w-8 bg-ink/25" aria-hidden="true" />
          Tools &amp; systems
        </p>
      </Reveal>
      <ul
        ref={gridRef}
        className="grid grid-cols-2 gap-px overflow-hidden border border-ink/10 bg-ink/10 sm:grid-cols-3 lg:grid-cols-4"
        aria-label="Tools"
      >
        {tools.map((tool, i) => {
          const Fragment = FRAGMENTS[tool.frag];
          const link = toolLinks.find((l) => l.id === tool.frag);
          return (
            <li
              key={tool.name}
              className="tool-cell group relative bg-background p-5 sm:p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <span
                  aria-hidden="true"
                  className="font-display text-[12px] italic leading-none text-bronze/50"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <Fragment />
              </div>
              <p className="mt-5 text-[14.5px] font-semibold leading-snug tracking-tight text-foreground transition-transform duration-300 group-hover:translate-x-0.5">
                {tool.name}
              </p>
              {/* what the tool serves — the capability link (verified pairings) */}
              {link ? (
                <p className="mt-2 text-[12px] leading-relaxed text-ink-muted">
                  {link.serves.join(" · ")}
                </p>
              ) : null}
              {/* cell rule — a quiet hairline that fills on hover */}
              <div
                aria-hidden="true"
                className="tool-cell-rule mt-4 h-px w-full origin-left"
              />
            </li>
          );
        })}
      </ul>

      {/* Capability map — the clusters above, plotted as a relationship
          system (nodes + links). Desktop only; the index remains the
          accessible source of truth. */}
      {showMap ? (
        <div className="mt-14">
          <Reveal>
            <p className="eyebrow mb-6 flex items-center gap-3">
              <span className="inline-block h-px w-8 bg-ink/25" aria-hidden="true" />
              How the capabilities connect
            </p>
          </Reveal>
          <div className="relative mx-auto aspect-[4/3] max-w-[760px] overflow-hidden border border-ink/10 bg-card">
            <TileVisual name="capability-map" inset="2%">
              <CapabilityMap
                clusters={skillClusters.map((cluster) => ({
                  index: cluster.index,
                  label: cluster.label,
                }))}
              />
            </TileVisual>
            {/* frame ticks */}
            <span
              className="absolute top-3 left-3 h-3 w-3 border-t border-l border-ink/15"
              aria-hidden="true"
            />
            <span
              className="absolute right-3 bottom-3 h-3 w-3 border-r border-b border-ink/15"
              aria-hidden="true"
            />
          </div>
        </div>
      ) : null}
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
 * typographic grid with interface-native SVG fragments. Everything is real
 * DOM/SVG — readable without hover, JS or motion.
 */
export function Skills() {
  return (
    <Section
      id="skills"
      index="03"
      eyebrow="Capabilities"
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
