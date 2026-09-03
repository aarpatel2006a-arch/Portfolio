import { ArrowUpRight } from "lucide-react";
import type { ComponentType } from "react";
import { skillClusters, type SkillCluster } from "@/data/skills";
import { Section } from "./Section";

/* ── Abstract capability compositions ─────────────────────────────────────
   Decorative SVG "visual language" for each cluster. Strictly abstract —
   no numbers, no performance claims — finance/business-inspired shapes:
   an analytical curve, a layered enterprise stack, a spreadsheet grid and
   a decision network. Purely decorative (aria-hidden), swapped on row
   hover via CSS. */

function CurveComposition() {
  const grid: { x: number; y: number }[] = [];
  for (let x = 48; x <= 356; x += 44) {
    for (let y = 64; y <= 300; y += 48) grid.push({ x, y });
  }
  const pts = [
    [48, 262], [92, 238], [136, 246], [180, 206], [224, 190],
    [268, 184], [312, 140], [352, 108],
  ] as const;
  return (
    <svg viewBox="0 0 400 340" className="h-full w-full" aria-hidden="true">
      {grid.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r="1.4" className="viz-line-soft" />
      ))}
      {/* baseline */}
      <line x1="48" y1="262" x2="352" y2="262" strokeDasharray="2 6" className="viz-line" />
      {/* area under the curve */}
      <path
        d={`M ${pts[0][0]} ${pts[0][1]} L ${pts
          .slice(1)
          .map((p) => `${p[0]} ${p[1]}`)
          .join(" L ")} L 352 340 L 48 340 Z`}
        className="viz-accent-fill"
        stroke="none"
      />
      {/* analytical step line */}
      <path
        d={`M ${pts.map((p) => p.join(" ")).join(" L ")}`}
        fill="none"
        strokeWidth="1.6"
        className="viz-line-strong"
      />
      {pts.map((p, i) => (
        <circle
          key={i}
          cx={p[0]}
          cy={p[1]}
          r={i === pts.length - 1 ? 3.6 : 2.4}
          className={i === pts.length - 1 ? "viz-node-active" : "viz-node"}
        />
      ))}
      {/* trend annotation */}
      <path d="M 316 116 L 340 98" className="viz-accent" strokeWidth="1.4" />
      <path d="M 328 96 L 342 96 L 342 110" fill="none" className="viz-accent" strokeWidth="1.2" />
    </svg>
  );
}

function StackComposition() {
  const bars = [
    { y: 74, w: 224, x: 88, accent: false },
    { y: 154, w: 172, x: 114, accent: false },
    { y: 234, w: 120, x: 140, accent: true },
  ];
  return (
    <svg viewBox="0 0 400 340" className="h-full w-full" aria-hidden="true">
      {/* left rail */}
      <line x1="72" y1="60" x2="72" y2="296" className="viz-line" />
      {bars.map((b, i) => (
        <g key={i}>
          <line
            x1="72"
            y1={b.y + 13}
            x2={b.x - 8}
            y2={b.y + 13}
            className="viz-line-soft"
          />
          <rect
            x={b.x}
            y={b.y}
            width={b.w}
            height="26"
            rx="13"
            fill="none"
            strokeWidth="1.4"
            className={b.accent ? "viz-accent" : "viz-line-strong"}
          />
          {/* module ticks inside each bar */}
          <line x1={b.x + 26} y1={b.y + 6} x2={b.x + b.w - 26} y2={b.y + 6} className="viz-line-soft" />
          <circle
            cx="72"
            cy={b.y + 13}
            r="3"
            className={b.accent ? "viz-node-active" : "viz-node"}
          />
        </g>
      ))}
      {/* upward signal */}
      <path d="M 326 296 L 326 84" className="viz-accent" strokeWidth="1.2" strokeDasharray="1 5" />
      <path d="M 326 84 L 326 96 M 316 88 L 326 76 L 336 88" fill="none" className="viz-accent" strokeWidth="1.2" />
    </svg>
  );
}

function GridComposition() {
  const cells: { x: number; y: number; active: boolean }[] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 6; c++) {
      cells.push({
        x: 108 + c * 32,
        y: 92 + r * 42,
        active: c === r + 1 || (c === 4 && r === 2),
      });
    }
  }
  return (
    <svg viewBox="0 0 400 340" className="h-full w-full" aria-hidden="true">
      {/* sheet header */}
      <line x1="88" y1="52" x2="324" y2="52" className="viz-line-strong" strokeWidth="1.6" />
      <line x1="88" y1="62" x2="324" y2="62" className="viz-line-soft" />
      <line x1="88" y1="72" x2="324" y2="72" className="viz-line-soft" />
      {/* reference band behind one column */}
      <rect x="140" y="72" width="32" height="168" className="viz-accent-fill" stroke="none" />
      {cells.map((cell, i) => (
        <rect
          key={i}
          x={cell.x}
          y={cell.y}
          width="20"
          height="20"
          fill="none"
          strokeWidth={cell.active ? 1.6 : 1}
          rx="1"
          className={cell.active ? "viz-accent" : "viz-line"}
        />
      ))}
      {/* trailing tick row */}
      <line x1="88" y1="262" x2="324" y2="262" className="viz-line-soft" />
      <circle cx="108" cy="290" r="3" className="viz-node" />
      <circle cx="140" cy="290" r="3" className="viz-node-active" />
      <circle cx="172" cy="290" r="3" className="viz-node" />
    </svg>
  );
}

function NetworkComposition() {
  return (
    <svg viewBox="0 0 400 340" className="h-full w-full" aria-hidden="true">
      {/* decision flow */}
      <path d="M 140 88 L 196 164 M 260 88 L 196 164 M 196 164 L 148 248 M 196 164 L 244 248" fill="none" strokeWidth="1.3" className="viz-line" />
      {/* secondary faint loop */}
      <path d="M 140 88 L 260 88 M 148 248 L 244 248" className="viz-line-soft" strokeWidth="1" strokeDasharray="2 6" />
      {/* nodes */}
      <circle cx="140" cy="88" r="5" className="viz-node" />
      <circle cx="260" cy="88" r="5" className="viz-node" />
      <circle cx="196" cy="164" r="7" className="viz-node-active" />
      <circle cx="148" cy="248" r="5" className="viz-node" />
      <circle cx="244" cy="248" r="5" className="viz-node" />
      {/* ring around the decision node */}
      <circle cx="196" cy="164" r="14" fill="none" className="viz-accent" strokeWidth="1" />
      {/* corner ticks */}
      <path d="M 52 76 h 24 M 52 88 h 16 M 324 264 h 24 M 336 276 h 12" className="viz-line-soft" strokeWidth="1.2" />
    </svg>
  );
}

const compositions: Record<SkillCluster["id"], ComponentType> = {
  "business-analysis": CurveComposition,
  "enterprise-systems": StackComposition,
  tools: GridComposition,
  professional: NetworkComposition,
};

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
 * Editorial rows (one per cluster) with hover choreography on fine pointers;
 * a contextual abstract composition sits alongside on desktop and swaps to
 * match the hovered cluster. All content is fully readable without hover or
 * JS — the composition is decorative only.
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

        {/* Contextual abstract composition — decorative companion */}
        <aside
          aria-hidden="true"
          className="expertise-viz-col lg:sticky lg:top-28 lg:col-span-5"
        >
          <div className="relative aspect-[4/5] overflow-hidden border border-ink/10 bg-card">
            {skillClusters.map((cluster) => {
              const Composition = compositions[cluster.id];
              return (
                <div key={cluster.id} data-viz-layer={cluster.index}>
                  <Composition />
                </div>
              );
            })}
            {/* frame ticks */}
            <span className="absolute top-3 left-3 h-3 w-3 border-t border-l border-ink/15" aria-hidden="true" />
            <span className="absolute right-3 bottom-3 h-3 w-3 border-r border-b border-ink/15" aria-hidden="true" />
          </div>
          <p className="eyebrow mt-5 flex items-center gap-3">
            <span className="inline-block h-px w-8 bg-ink/25" aria-hidden="true" />
            Analytical composition
          </p>
          <p className="mt-2 text-[11.5px] leading-relaxed text-ink-muted">
            Abstract visual language — not data.
          </p>
        </aside>
      </div>
    </Section>
  );
}
