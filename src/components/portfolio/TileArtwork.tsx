import type { ReactNode } from "react";

/**
 * ─── Tile artwork ────────────────────────────────────────────────────────────
 * One designed visual story per tile concept, built entirely from SVG + the
 * site's own ink/bronze tokens. No stock photography, no invented facts.
 *
 * Every composition uses the same five-layer language so the site reads as a
 * single visual system while each tile still tells a different story:
 *
 *   data-tv="grid"     background structure (dot matrices, rulers, paper)
 *   data-tv="struct"   structural geometry (frames, sheets, lanes, pods)
 *   data-tv="data"     the information layer (cells, bars, edges, rows)
 *   data-tv="primary"  the primary object (chart, document, decision path)
 *   data-tv="fore"     small foreground details (ticks, marks, annotations)
 *
 * Paths that should "draw themselves" carry `data-tv-draw` plus a normalised
 * `pathLength={1}` so a single stroke-dashoffset tween draws any length of
 * line. `TileVisual` reads these hooks to animate the layers.
 */

export type TileKind =
  | "tools"
  | "experience"
  | "capability"
  | "finance"
  | "strategy"
  | "research"
  | "credentials"
  | "operations";

/** A drawable hairline — animates from nothing to fully drawn. */
function Draw({
  d,
  className = "viz-line",
  width = 1.4,
  dashed = false,
}: {
  d: string;
  className?: string;
  width?: number;
  dashed?: boolean;
}) {
  return (
    <path
      d={d}
      className={className}
      fill="none"
      strokeWidth={width}
      pathLength={dashed ? undefined : 1}
      strokeDasharray={dashed ? "2 5" : 1}
      {...(dashed ? {} : { "data-tv-draw": "" })}
    />
  );
}

/** Diamond marker used for milestones and decision points. */
function Diamond({
  x,
  y,
  r = 6,
  className = "viz-node",
}: {
  x: number;
  y: number;
  r?: number;
  className?: string;
}) {
  return (
    <path
      d={`M ${x - r} ${y} L ${x} ${y - r} L ${x + r} ${y} L ${x} ${y + r} Z`}
      className={className}
      strokeWidth="1.3"
    />
  );
}

/** Dot matrix — the shared background texture of every tile. */
function DotMatrix({
  xs,
  ys,
  r = 1,
}: {
  xs: number[];
  ys: number[];
  r?: number;
}) {
  return (
    <>
      {xs.map((x) =>
        ys.map((y) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={r} className="viz-dot" />
        )),
      )}
    </>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   TOOLS — an editorial "professional toolkit": a working sheet, populated
   cells, a reporting bar fragment and a floating operations panel.
   ───────────────────────────────────────────────────────────────────────────── */
function ToolsVisual() {
  const cells: { x: number; y: number; accent: boolean }[] = [];
  for (let c = 0; c < 3; c++) {
    for (let r = 0; r < 2; r++) {
      cells.push({ x: 150 + c * 58, y: 112 + r * 44, accent: (c + r) % 3 === 1 });
    }
  }
  const bars = [
    { x: 300, h: 22 },
    { x: 312, h: 38 },
    { x: 324, h: 30 },
    { x: 336, h: 46 },
  ];
  return (
    <>
      <g data-tv="grid">
        <DotMatrix xs={[56, 104, 152, 200, 248, 296, 344]} ys={[64, 112, 160, 208, 256]} />
      </g>

      <g data-tv="struct">
        <rect x="76" y="68" width="248" height="172" rx="3" className="viz-panel" fill="none" />
        <line x1="76" y1="96" x2="324" y2="96" className="viz-line" />
        <line x1="140" y1="96" x2="140" y2="240" className="viz-line-soft" />
        <line x1="198" y1="96" x2="198" y2="240" className="viz-line-soft" />
        <line x1="256" y1="96" x2="256" y2="240" className="viz-line-soft" />
        <line x1="76" y1="136" x2="256" y2="136" className="viz-line-soft" />
        <line x1="76" y1="180" x2="256" y2="180" className="viz-line-soft" />
        <line x1="76" y1="224" x2="256" y2="224" className="viz-line-soft" />
      </g>

      <g data-tv="data">
        {cells.map((cell) => (
          <rect
            key={`${cell.x}-${cell.y}`}
            x={cell.x}
            y={cell.y}
            width="20"
            height="20"
            rx="1.5"
            fill="none"
            className={cell.accent ? "viz-accent" : "viz-line"}
            strokeWidth={cell.accent ? 1.6 : 1}
          />
        ))}
        {bars.map((bar) => (
          <rect
            key={bar.x}
            x={bar.x}
            y={240 - bar.h}
            width="7"
            height={bar.h}
            rx="1.5"
            className="viz-hatch"
          />
        ))}
      </g>

      <g data-tv="primary">
        <path d="M 198 240 L 198 208 L 220 208" fill="none" className="viz-line" strokeWidth="1.2" />
        <rect x="200" y="168" width="122" height="82" rx="3" className="viz-panel" fill="none" />
        <line x1="214" y1="188" x2="308" y2="188" className="viz-line-soft" />
        <line x1="214" y1="204" x2="286" y2="204" className="viz-line-soft" />
        <rect x="214" y="226" width="94" height="6" rx="3" className="viz-band" />
        <rect x="214" y="226" width="56" height="6" rx="3" className="viz-accent-fill" />
      </g>

      <g data-tv="fore">
        <line x1="332" y1="112" x2="352" y2="112" className="viz-line-soft" />
        <line x1="342" y1="102" x2="342" y2="122" className="viz-line-soft" />
        <circle cx="342" cy="112" r="7" fill="none" className="viz-accent" strokeWidth="1" />
        <circle cx="90" cy="268" r="2.4" className="viz-node-active" />
        <circle cx="112" cy="268" r="2.4" className="viz-node" />
        <circle cx="134" cy="268" r="2.4" className="viz-node" />
        <path d="M 84 78 h 12 M 304 230 h 12" className="viz-line" strokeWidth="1.2" fill="none" />
      </g>
    </>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   EXPERIENCE — an editorial working document stack: research sheets, and a
   delivery timeline marking research → analysis → decision → execution.
   ───────────────────────────────────────────────────────────────────────────── */
function ExperienceVisual() {
  const lines = [124, 92, 138, 104, 130, 86];
  const milestones = [96, 168, 240, 312];
  return (
    <>
      <g data-tv="grid">
        <line x1="48" y1="56" x2="352" y2="56" className="viz-line-soft" />
        <line x1="48" y1="256" x2="352" y2="256" className="viz-line-soft" />
        <DotMatrix xs={[52, 76, 324, 348]} ys={[96, 140, 184, 228]} />
      </g>

      <g data-tv="struct">
        <rect x="100" y="44" width="196" height="188" rx="2.5" className="viz-panel-soft" fill="none" />
        <rect x="82" y="60" width="200" height="192" rx="2.5" className="viz-panel-soft" fill="none" />
        <rect x="62" y="78" width="206" height="198" rx="2.5" className="viz-panel" fill="none" />
        <line x1="78" y1="106" x2="252" y2="106" className="viz-line" />
      </g>

      <g data-tv="data">
        {lines.map((w, i) => (
          <rect
            key={i}
            x="78"
            y={122 + i * 18}
            width={w}
            height="5"
            rx="1"
            className="viz-band"
          />
        ))}
        <Draw
          d="M 206 214 L 206 194 L 222 194 L 222 176 L 238 176 L 238 152 L 254 152"
          className="viz-accent"
          width={1.5}
        />
      </g>

      <g data-tv="primary">
        <line x1="52" y1="272" x2="348" y2="272" className="viz-line" strokeWidth="1.2" />
        {milestones.map((x, i) => (
          <Diamond
            key={x}
            x={x}
            y={272}
            r={i === 2 ? 7 : 5.5}
            className={i === 2 ? "viz-node-active" : "viz-node"}
          />
        ))}
        <path d="M 268 130 L 292 130" fill="none" className="viz-line" strokeWidth="1.2" />
        <rect x="292" y="114" width="52" height="32" rx="2.5" className="viz-panel" fill="none" />
        <line x1="302" y1="126" x2="334" y2="126" className="viz-line-soft" />
        <line x1="302" y1="136" x2="322" y2="136" className="viz-line-soft" />
      </g>

      <g data-tv="fore">
        {[96, 168, 312].map((x) => (
          <line key={x} x1={x} y1="282" x2={x} y2="292" className="viz-line-soft" />
        ))}
        <path d="M 296 84 h 14 M 296 70 v 14" className="viz-accent" strokeWidth="1.2" fill="none" />
        <circle cx="240" cy="272" r="2.5" className="viz-node" />
      </g>
    </>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   CAPABILITY — a capability map: four clusters wired into a central hub.
   Nodes, edges and cluster pods assemble progressively on scroll.
   ───────────────────────────────────────────────────────────────────────────── */
const CLUSTERS = [
  { id: "01", cx: 104, cy: 88, nodes: [[74, 68], [132, 70], [96, 116]] },
  { id: "02", cx: 296, cy: 88, nodes: [[266, 68], [326, 72], [300, 116]] },
  { id: "03", cx: 104, cy: 212, nodes: [[72, 190], [134, 194], [98, 240]] },
  { id: "04", cx: 296, cy: 212, nodes: [[266, 190], [328, 194], [298, 240]] },
] as const;

function CapabilityVisual() {
  return (
    <>
      <g data-tv="grid">
        <DotMatrix xs={[56, 200, 344]} ys={[64, 150, 236]} />
      </g>

      <g data-tv="struct">
        <circle cx="200" cy="150" r="30" fill="none" className="viz-line-soft" strokeWidth="1" />
        <circle
          cx="200"
          cy="150"
          r="46"
          fill="none"
          className="viz-line-soft"
          strokeWidth="0.8"
          strokeDasharray="2 6"
        />
      </g>

      <g data-tv="data">
        {CLUSTERS.map((cluster) => (
          <Draw
            key={cluster.id}
            d={`M 200 150 L ${cluster.cx} ${cluster.cy}`}
            className="viz-line"
            width={1.3}
          />
        ))}
        {CLUSTERS.map((cluster) =>
          cluster.nodes.map((node, i) => {
            const next = cluster.nodes[(i + 1) % cluster.nodes.length];
            return (
              <Draw
                key={`${cluster.id}-${i}`}
                d={`M ${node[0]} ${node[1]} L ${next[0]} ${next[1]}`}
                className="viz-line-soft"
                width={1}
              />
            );
          }),
        )}
      </g>

      <g data-tv="primary">
        {CLUSTERS.map((cluster) => (
          <g key={cluster.id} data-map-cluster={cluster.id}>
            {/* the cluster's pod — isolates with its nodes on row hover */}
            <rect
              x={cluster.cx - 62}
              y={cluster.cy - 42}
              width="124"
              height="84"
              rx="8"
              fill="none"
              className="viz-line-soft"
              strokeWidth="1"
              strokeDasharray="3 5"
            />
            {cluster.nodes.map((node, i) => (
              <circle key={i} cx={node[0]} cy={node[1]} r="3.6" className="viz-node" strokeWidth="1.2" />
            ))}
            <circle cx={cluster.cx} cy={cluster.cy} r="6" className="viz-node-active" strokeWidth="1.2" />
          </g>
        ))}
        <circle cx="200" cy="150" r="9" className="viz-node-active" strokeWidth="1.3" />
      </g>

      <g data-tv="fore">
        {[
          [200, 122],
          [200, 178],
          [172, 150],
          [228, 150],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="1.8" className="viz-dot" />
        ))}
        <circle cx="200" cy="150" r="18" fill="none" className="viz-accent" strokeWidth="1" strokeDasharray="1 4" />
      </g>
    </>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   FINANCE — analysis: a plotted trend inside a valuation grid, with the
   supporting distribution behind it and an analytical annotation in front.
   ───────────────────────────────────────────────────────────────────────────── */
function FinanceVisual() {
  const bars = [
    { x: 80, h: 30 },
    { x: 120, h: 52 },
    { x: 160, h: 42 },
    { x: 200, h: 74 },
    { x: 240, h: 60 },
    { x: 280, h: 92 },
    { x: 320, h: 78 },
  ];
  const points = [
    [64, 208],
    [112, 190],
    [160, 196],
    [208, 166],
    [256, 150],
    [304, 112],
    [352, 84],
  ] as const;
  return (
    <>
      <g data-tv="grid">
        <DotMatrix xs={[64, 112, 160, 208, 256, 304, 352]} ys={[80, 120, 160, 200, 240]} />
      </g>

      <g data-tv="struct">
        <rect x="64" y="108" width="288" height="44" className="viz-fill-soft" />
        <line x1="64" y1="240" x2="352" y2="240" className="viz-line" strokeWidth="1.2" />
        <line x1="64" y1="60" x2="64" y2="240" className="viz-line" strokeWidth="1.2" />
        <line x1="64" y1="108" x2="352" y2="108" className="viz-line-soft" />
        <line x1="64" y1="152" x2="352" y2="152" className="viz-line-soft" />
        <line x1="64" y1="196" x2="352" y2="196" className="viz-line-soft" />
      </g>

      <g data-tv="data">
        {bars.map((bar) => (
          <rect
            key={bar.x}
            x={bar.x}
            y={240 - bar.h}
            width="16"
            height={bar.h}
            rx="1.5"
            className="viz-hatch"
          />
        ))}
      </g>

      <g data-tv="primary">
        <path
          d={`M ${points[0][0]} ${points[0][1]} L ${points
            .slice(1)
            .map((p) => `${p[0]} ${p[1]}`)
            .join(" L ")} L 352 240 L 64 240 Z`}
          className="viz-accent-fill"
          stroke="none"
        />
        <Draw
          d={`M ${points.map((p) => `${p[0]} ${p[1]}`).join(" L ")}`}
          className="viz-line-strong"
          width={1.8}
        />
        {points.map((p, i) => (
          <circle
            key={i}
            cx={p[0]}
            cy={p[1]}
            r={i === points.length - 1 ? 4.2 : 2.6}
            className={i === points.length - 1 ? "viz-node-active" : "viz-node"}
            strokeWidth="1.2"
          />
        ))}
      </g>

      <g data-tv="fore">
        <Draw d="M 300 96 L 330 78" className="viz-accent" width={1.2} />
        <path d="M 330 72 L 342 72 L 342 84" fill="none" className="viz-accent" strokeWidth="1.2" />
        <path d="M 352 70 L 359 82 L 345 82 Z" className="viz-node-active" strokeWidth="1" />
        <line x1="64" y1="248" x2="64" y2="256" className="viz-line-soft" />
        <line x1="208" y1="248" x2="208" y2="256" className="viz-line-soft" />
        <line x1="352" y1="248" x2="352" y2="256" className="viz-line-soft" />
      </g>
    </>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   STRATEGY — decision making: a strategic matrix crossed with a branching
   path from a single decision root to prioritised outcomes.
   ───────────────────────────────────────────────────────────────────────────── */
const STRATEGY_EDGES = [
  "M 200 244 L 116 172",
  "M 200 244 L 200 172",
  "M 200 244 L 284 172",
  "M 116 172 L 84 112",
  "M 116 172 L 148 112",
  "M 200 172 L 200 112",
  "M 284 172 L 252 112",
  "M 284 172 L 316 112",
];
const STRATEGY_LEAVES = [
  [84, 112],
  [148, 112],
  [200, 112],
  [252, 112],
  [316, 112],
] as const;

function StrategyVisual() {
  return (
    <>
      <g data-tv="grid">
        <DotMatrix xs={[80, 128, 176, 224, 272, 320]} ys={[76, 124, 172, 220, 262]} />
      </g>

      <g data-tv="struct">
        <rect x="72" y="60" width="256" height="204" rx="3" className="viz-panel-soft" fill="none" />
        <line x1="200" y1="60" x2="200" y2="264" className="viz-line-soft" strokeDasharray="2 5" />
        <line x1="72" y1="162" x2="328" y2="162" className="viz-line-soft" strokeDasharray="2 5" />
      </g>

      <g data-tv="data">
        {STRATEGY_EDGES.map((d) => (
          <Draw key={d} d={d} className="viz-line" width={1.2} />
        ))}
      </g>

      <g data-tv="primary">
        {STRATEGY_LEAVES.map(([x, y]) => (
          <circle
            key={`${x}-${y}`}
            cx={x}
            cy={y}
            r={x === 252 ? 5 : 3.8}
            className={x === 252 ? "viz-node-active" : "viz-node"}
            strokeWidth="1.2"
          />
        ))}
        <circle cx="116" cy="172" r="4.6" className="viz-node" strokeWidth="1.2" />
        <circle cx="200" cy="172" r="4.6" className="viz-node" strokeWidth="1.2" />
        <circle cx="284" cy="172" r="4.6" className="viz-node" strokeWidth="1.2" />
        <circle cx="200" cy="244" r="7" className="viz-node-active" strokeWidth="1.3" />
        <circle cx="200" cy="244" r="14" fill="none" className="viz-accent" strokeWidth="1" />
      </g>

      <g data-tv="fore">
        <rect x="336" y="118" width="20" height="6" rx="3" className="viz-band" />
        <rect x="336" y="132" width="14" height="6" rx="3" className="viz-band" />
        <rect x="336" y="146" width="9" height="6" rx="3" className="viz-accent-fill" />
        <Draw d="M 258 104 L 272 92" className="viz-accent" width={1.2} />
        <circle cx="72" cy="60" r="1.8" className="viz-dot" />
        <circle cx="328" cy="264" r="1.8" className="viz-dot" />
      </g>
    </>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   RESEARCH — investigation: a survey response grid with a highlighted
   finding, over a methodology panel carrying the summary chart.
   ───────────────────────────────────────────────────────────────────────────── */
function ResearchVisual() {
  const rows = [70, 96, 122, 148];
  const highlight = { row: 2, col: 3 };
  const summaryBars = [
    { x: 92, h: 26 },
    { x: 118, h: 40 },
    { x: 144, h: 32 },
    { x: 170, h: 52 },
    { x: 196, h: 44 },
  ];
  return (
    <>
      <g data-tv="grid">
        <line x1="56" y1="58" x2="352" y2="58" className="viz-line-soft" />
        {rows.map((y) => (
          <line key={y} x1="56" y1={y + 22} x2="352" y2={y + 22} className="viz-line-soft" />
        ))}
        <line x1="56" y1="186" x2="352" y2="186" className="viz-line" />
      </g>

      <g data-tv="struct">
        {rows.map((y) => (
          <rect
            key={y}
            x="76"
            y={y}
            width="256"
            height="22"
            rx="2.5"
            className="viz-panel-soft"
            fill="none"
          />
        ))}
      </g>

      <g data-tv="data">
        {rows.map((y, ri) =>
          [0, 1, 2, 3, 4].map((c) => {
            const on = ri === highlight.row && c === highlight.col;
            return (
              <rect
                key={`${y}-${c}`}
                x={90 + c * 30}
                y={y + 5}
                width="13"
                height="12"
                rx="1"
                fill="none"
                className={on ? "viz-node-active" : "viz-line-soft"}
                strokeWidth={on ? 1.6 : 1}
              />
            );
          }),
        )}
        <rect x="90" y={rows[1] + 5} width="103" height="12" className="viz-accent-fill" />
      </g>

      <g data-tv="primary">
        <rect x="76" y="200" width="256" height="72" rx="3" className="viz-panel" fill="none" />
        {summaryBars.map((bar) => (
          <rect
            key={bar.x}
            x={bar.x}
            y={258 - bar.h}
            width="14"
            height={bar.h}
            rx="1.5"
            className="viz-hatch"
          />
        ))}
        <Draw
          d="M 224 250 L 246 232 L 268 240 L 290 214 L 312 204"
          className="viz-line-strong"
          width={1.6}
        />
        <line x1="224" y1="262" x2="320" y2="262" className="viz-line-soft" />
      </g>

      <g data-tv="fore">
        <Draw d="M 60 70 v 100" className="viz-accent" width={1.2} />
        <line x1="56" y1="70" x2="66" y2="70" className="viz-accent" />
        <line x1="56" y1="170" x2="66" y2="170" className="viz-accent" />
        <circle cx="183" cy="128" r="2.4" className="viz-node-active" />
        <line x1="76" y1="292" x2="332" y2="292" className="viz-line-soft" />
      </g>
    </>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   CREDENTIALS — an archive: stacked record cards, tabbed edges and a
   certification mark. Deliberately abstract — no invented seals or numbers.
   ───────────────────────────────────────────────────────────────────────────── */
function CredentialsVisual() {
  const rows = [140, 162, 184, 206];
  return (
    <>
      <g data-tv="grid">
        <DotMatrix xs={[48, 76, 324, 352]} ys={[64, 112, 160, 208, 256]} />
      </g>

      <g data-tv="struct">
        <rect x="150" y="46" width="176" height="222" rx="3" className="viz-panel-soft" fill="none" />
        <rect x="124" y="62" width="182" height="216" rx="3" className="viz-panel-soft" fill="none" />
        <rect x="96" y="80" width="192" height="204" rx="3" className="viz-panel" fill="none" />
        <rect x="96" y="80" width="64" height="12" rx="3" className="viz-band" />
        <rect x="124" y="62" width="52" height="10" rx="2" className="viz-band" />
      </g>

      <g data-tv="data">
        <rect x="112" y="104" width="160" height="24" rx="2" className="viz-fill-soft" />
        <line x1="120" y1="116" x2="216" y2="116" className="viz-line-soft" />
        {rows.map((y, i) => (
          <g key={y}>
            <line x1="112" y1={y} x2="230" y2={y} className="viz-line-soft" />
            <line x1="248" y1={y} x2={i % 2 === 0 ? 268 : 258} y2={y} className="viz-line" />
          </g>
        ))}
      </g>

      <g data-tv="primary">
        <circle cx="238" cy="196" r="26" fill="none" className="viz-line" strokeWidth="1.2" />
        <circle cx="238" cy="196" r="18" fill="none" className="viz-accent" strokeWidth="1" strokeDasharray="1 4" />
        <Draw d="M 230 196 L 236 202 L 248 188" className="viz-line-strong" width={1.8} />
        <rect x="216" y="236" width="60" height="7" rx="3.5" className="viz-band" />
        <rect x="216" y="236" width="34" height="7" rx="3.5" className="viz-accent-fill" />
      </g>

      <g data-tv="fore">
        <path d="M 288 284 L 288 262 L 266 284 Z" className="viz-panel-soft" strokeWidth="1" />
        <line x1="112" y1="248" x2="150" y2="248" className="viz-line-soft" />
        <line x1="112" y1="260" x2="136" y2="260" className="viz-line-soft" />
        <circle cx="112" cy="272" r="2.2" className="viz-node-active" />
      </g>
    </>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   OPERATIONS — execution: a planning board with swimlanes, scheduled work
   blocks, dependencies and a live milestone marker.
   ───────────────────────────────────────────────────────────────────────────── */
function OperationsVisual() {
  const lanes = [80, 132, 184];
  const bars = [
    { x: 84, y: 101, w: 88, accent: false },
    { x: 182, y: 101, w: 60, accent: false },
    { x: 104, y: 153, w: 100, accent: false },
    { x: 212, y: 153, w: 52, accent: true },
    { x: 84, y: 205, w: 72, accent: false },
    { x: 164, y: 205, w: 116, accent: false },
  ];
  return (
    <>
      <g data-tv="grid">
        {[108, 152, 196, 240, 284, 328].map((x) => (
          <line key={x} x1={x} y1="64" x2={x} y2="252" className="viz-line-soft" />
        ))}
        {[80, 132, 184, 236].map((y) => (
          <line key={y} x1="64" y1={y} x2="352" y2={y} className="viz-line-soft" />
        ))}
      </g>

      <g data-tv="struct">
        {lanes.map((y) => (
          <rect key={y} x="64" y={y} width="288" height="52" rx="2.5" className="viz-panel-soft" fill="none" />
        ))}
      </g>

      <g data-tv="data">
        {bars.map((bar) => (
          <rect
            key={`${bar.x}-${bar.y}`}
            x={bar.x}
            y={bar.y - 5}
            width={bar.w}
            height="10"
            rx="5"
            className={bar.accent ? "viz-accent-fill" : "viz-hatch"}
          />
        ))}
      </g>

      <g data-tv="primary">
        <Draw d="M 172 101 L 172 84 L 230 84 L 230 96" className="viz-line" width={1.2} />
        <Draw d="M 204 153 L 204 132 L 270 132 L 270 144" className="viz-line" width={1.2} />
        <Diamond x={182} y={101} r={6.5} />
        <Diamond x={230} y={153} r={6.5} className="viz-node-active" />
        <Diamond x={164} y={205} r={6.5} />
        <line x1="278" y1="64" x2="278" y2="256" className="viz-accent" strokeDasharray="2 5" strokeWidth="1.2" />
      </g>

      <g data-tv="fore">
        <path d="M 270 58 L 286 58 L 278 70 Z" className="viz-node-active" strokeWidth="1" />
        <line x1="64" y1="264" x2="352" y2="264" className="viz-line-soft" />
        {[64, 128, 192, 256, 320].map((x) => (
          <line key={x} x1={x} y1="264" x2={x} y2="272" className="viz-line-soft" />
        ))}
        <circle cx="64" cy="252" r="2.2" className="viz-dot" />
      </g>
    </>
  );
}

const ARTWORK: Record<TileKind, () => ReactNode> = {
  tools: ToolsVisual,
  experience: ExperienceVisual,
  capability: CapabilityVisual,
  finance: FinanceVisual,
  strategy: StrategyVisual,
  research: ResearchVisual,
  credentials: CredentialsVisual,
  operations: OperationsVisual,
};

export function TileArtwork({ kind }: { kind: TileKind }) {
  const Art = ARTWORK[kind];
  return <Art />;
}
