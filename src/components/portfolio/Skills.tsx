import { ArrowUpRight } from "lucide-react";
import { skillClusters, type SkillCluster } from "@/data/skills";
import { Section } from "./Section";
import { TileVisual } from "./TileVisual";

function Row({ cluster }: { cluster: SkillCluster }) {
  return (
    <div
      data-expert-row={cluster.index}
      className="expertise-row group relative border-b border-ink/10 py-9 transition-colors duration-300 md:py-11"
    >
      <div className="flex items-start justify-between gap-6">
        <div className="flex items-start gap-5">
          <span
            aria-hidden="true"
            className="expertise-row-index font-display text-[1.35rem] leading-none text-bronze/60"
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
        <ArrowUpRight
          className="expertise-row-arrow mt-1 h-4 w-4 shrink-0 text-bronze"
          aria-hidden="true"
        />
      </div>
      <ul className="mt-7 flex flex-wrap gap-2.5 pl-0">
        {cluster.skills.map((skill) => (
          <li
            key={skill}
            className="expertise-chip cursor-default rounded-full border border-ink/12 px-3.5 py-1.5 text-[12.5px] font-medium text-ink-soft"
          >
            {skill}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Expertise — an interactive capability index.
 *
 * The companion panel is a capability map: four clusters wired into a central
 * hub. It assembles node by node, edge by edge, as it enters the viewport and
 * disassembles in reverse on the way back up. Hovering a row isolates that
 * cluster inside the map, so the index and the visual read as one system.
 *
 * Everything is rendered with real DOM/SVG — no stock imagery, no invented
 * scores. All content is readable without hover or JS.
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
      intro="Business analysis, financial literacy, enterprise systems, and the professional skills that power effective decision-making — presented as capability clusters."
    >
      <div className="expertise-area grid items-start gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Index rows */}
        <div className="border-t border-ink/10 lg:col-span-7">
          {skillClusters.map((cluster) => (
            <Row key={cluster.id} cluster={cluster} />
          ))}
        </div>

        {/* Capability map + professional toolkit — the visual companions to
            the index: capability as a connected system, and the working
            toolkit as a structured operations surface. */}
        <aside className="lg:sticky lg:top-28 lg:col-span-5">
          <div className="relative aspect-[4/3] overflow-hidden border border-ink/10 bg-card">
            <TileVisual kind="capability" inset="3%" />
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

          <div className="relative mt-5 aspect-[4/3] overflow-hidden border border-ink/10 bg-card">
            <TileVisual kind="tools" inset="3%" start="top 96%" end="top 58%" />
          </div>

          <p className="mt-4 text-[11.5px] leading-relaxed text-ink-muted">
            Abstract capability map and working toolkit — no performance scores.
          </p>
        </aside>
      </div>
    </Section>
  );
}
