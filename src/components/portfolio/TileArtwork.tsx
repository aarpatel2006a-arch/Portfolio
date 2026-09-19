import type { JourneyEntry } from "@/data/experience";

/**
 * ─── Tile artwork ────────────────────────────────────────────────────────────
 * These are the only two compositions on the site, and both are built from the
 * real content of the section they sit in — no decorative abstraction:
 *
 *   CapabilityMap  plots the four capability clusters exactly as the index
 *                  lists them (same numbers, same labels), wired into a hub.
 *   JourneyChart   plots the real date spans of the professional journey on a
 *                  year axis, labelled with the same entries as the list.
 *
 * The `data-tv-*` hooks are read by `TileVisual`, which assembles the layers
 * on scroll in both directions.
 */

/** A hairline that draws itself (normalised path length + dash offset). */
function Draw({
  d,
  className = "viz-line",
  width = 1.3,
}: {
  d: string;
  className?: string;
  width?: number;
}) {
  return (
    <path
      d={d}
      className={className}
      fill="none"
      strokeWidth={width}
      pathLength={1}
      strokeDasharray={1}
      data-tv-draw=""
    />
  );
}

/** Background dot matrix — the shared texture of every tile. */
function DotMatrix({ xs, ys }: { xs: number[]; ys: number[] }) {
  return (
    <>
      {xs.map((x) =>
        ys.map((y) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={1} className="viz-dot" />
        )),
      )}
    </>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   CAPABILITY MAP
   Four clusters — the same four the index lists — each a pod of nodes wired
   into a central hub. Hovering a row isolates its cluster (see index.css).
   ───────────────────────────────────────────────────────────────────────────── */

const PODS = [
  { cx: 104, cy: 88 },
  { cx: 296, cy: 88 },
  { cx: 104, cy: 208 },
  { cx: 296, cy: 208 },
];

const NODE_OFFSETS: Array<[number, number]> = [
  [-30, -20],
  [28, -18],
  [-8, 28],
];

export function CapabilityMap({
  clusters,
}: {
  clusters: Array<{ index: string; label: string }>;
}) {
  return (
    <>
      <g data-tv="grid">
        <DotMatrix xs={[56, 200, 344]} ys={[64, 150, 236]} />
      </g>

      <g data-tv="struct">
        <circle cx="200" cy="150" r="26" fill="none" className="viz-line-soft" />
        <circle
          cx="200"
          cy="150"
          r="34"
          fill="none"
          className="viz-line-soft"
          strokeWidth="0.8"
          strokeDasharray="2 6"
        />
      </g>

      <g data-tv="data">
        {PODS.map((pod, i) => (
          <Draw key={`spoke-${i}`} d={`M 200 150 L ${pod.cx} ${pod.cy}`} className="viz-line" />
        ))}
        {PODS.map((pod, i) =>
          NODE_OFFSETS.map((offset, n) => {
            const next = NODE_OFFSETS[(n + 1) % NODE_OFFSETS.length];
            return (
              <Draw
                key={`edge-${i}-${n}`}
                d={`M ${pod.cx + offset[0]} ${pod.cy + offset[1]} L ${pod.cx + next[0]} ${pod.cy + next[1]}`}
                className="viz-line-soft"
                width={1}
              />
            );
          }),
        )}
      </g>

      <g data-tv="primary">
        {PODS.map((pod, i) => (
          <g key={`pod-${i}`} data-map-cluster={clusters[i]?.index ?? String(i + 1)}>
            <rect
              x={pod.cx - 62}
              y={pod.cy - 42}
              width="124"
              height="84"
              rx="8"
              fill="none"
              className="viz-line-soft"
              strokeDasharray="3 5"
            />
            {NODE_OFFSETS.map((offset, n) => (
              <circle
                key={n}
                cx={pod.cx + offset[0]}
                cy={pod.cy + offset[1]}
                r="3.6"
                className="viz-node"
                strokeWidth="1.2"
              />
            ))}
            <circle cx={pod.cx} cy={pod.cy} r="6" className="viz-node-active" strokeWidth="1.2" />
          </g>
        ))}
        <circle cx="200" cy="150" r="9" className="viz-node-active" strokeWidth="1.3" />
      </g>

      {/* Cluster captions — the same numbers and labels as the index rows */}
      <g data-tv="fore">
        <circle
          cx="200"
          cy="150"
          r="18"
          fill="none"
          className="viz-accent"
          strokeWidth="1"
          strokeDasharray="1 4"
        />
        {PODS.map((pod, i) => {
          const cluster = clusters[i];
          if (!cluster) return null;
          return (
            <g key={`caption-${i}`} data-map-cluster={cluster.index}>
              <text
                x={pod.cx}
                y={pod.cy + 58}
                textAnchor="middle"
                className="viz-text-accent"
              >
                {cluster.index}
              </text>
              <text x={pod.cx} y={pod.cy + 69} textAnchor="middle" className="viz-text">
                {cluster.label}
              </text>
            </g>
          );
        })}
      </g>
    </>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   JOURNEY CHART
   The professional journey plotted as spans on a year axis. Bars are the real
   date ranges; labels and periods are the same strings the list shows, so
   hovering a list entry can isolate its bar.
   ───────────────────────────────────────────────────────────────────────────── */

const YEAR_MIN = 2023;
const YEAR_MAX = 2026.75;
const PLOT_X = 156;
const PLOT_W = 216;
const ROW_Y = [96, 136, 176, 216];
const AXIS_Y = 246;
const YEARS = [2023, 2024, 2025, 2026];

const xOf = (year: number) =>
  PLOT_X + ((year - YEAR_MIN) / (YEAR_MAX - YEAR_MIN)) * PLOT_W;

export function JourneyChart({
  entries,
  activeId,
}: {
  entries: JourneyEntry[];
  activeId?: string | null;
}) {
  return (
    <>
      <g data-tv="grid">
        <DotMatrix xs={[40, 204, 352]} ys={[76, 152, 228]} />
        {YEARS.map((year) => (
          <line
            key={year}
            x1={xOf(year)}
            y1="70"
            x2={xOf(year)}
            y2={AXIS_Y}
            className="viz-line-soft"
          />
        ))}
      </g>

      <g data-tv="struct">
        {ROW_Y.map((y) => (
          <line
            key={y}
            x1="60"
            y1={y + 22}
            x2={PLOT_X + PLOT_W}
            y2={y + 22}
            className="viz-line-soft"
          />
        ))}
        <line x1={PLOT_X - 12} y1={AXIS_Y} x2={PLOT_X + PLOT_W} y2={AXIS_Y} className="viz-line" />
        {YEARS.map((year) => (
          <g key={year}>
            <line
              x1={xOf(year)}
              y1={AXIS_Y}
              x2={xOf(year)}
              y2={AXIS_Y + 5}
              className="viz-line-soft"
            />
            <text x={xOf(year)} y={AXIS_Y + 17} textAnchor="middle" className="viz-text">
              {year}
            </text>
          </g>
        ))}
      </g>

      {/* Bars — the plotted spans. Scale in from their start date. */}
      <g data-tv="bars">
        {entries.map((entry, i) => {
          const y = ROW_Y[i] ?? ROW_Y[ROW_Y.length - 1];
          const x1 = xOf(entry.span[0]);
          const x2 = xOf(entry.span[1]);
          const width = Math.max(10, x2 - x1);
          const active = activeId === entry.id;
          return (
            <g
              key={entry.id}
              data-tv-bar=""
              data-bar={entry.id}
            >
              <rect
                x={x1}
                y={y - 6}
                width={width}
                height="12"
                rx="6"
                className={`journey-bar ${active ? "journey-bar-active" : "viz-hatch"}`}
              />
            </g>
          );
        })}
      </g>

      {/* Labels — the same entries, in the same order, as the list */}
      <g data-tv="primary">
        {entries.map((entry, i) => {
          const y = ROW_Y[i] ?? ROW_Y[ROW_Y.length - 1];
          const active = activeId === entry.id;
          return (
            <g key={entry.id}>
              <text
                x="144"
                y={y - 2}
                textAnchor="end"
                className={active ? "viz-text-strong" : "viz-text-ink"}
              >
                {entry.label}
              </text>
              <text x="144" y={y + 10} textAnchor="end" className="viz-text-sm">
                {entry.period}
              </text>
            </g>
          );
        })}
      </g>

      {/* Begin markers — when each track started */}
      <g data-tv="fore">
        {entries.map((entry, i) => {
          const y = ROW_Y[i] ?? ROW_Y[ROW_Y.length - 1];
          return (
            <circle
              key={entry.id}
              cx={xOf(entry.span[0])}
              cy={y}
              r="2.6"
              className={activeId === entry.id ? "viz-node-active" : "viz-dot"}
            />
          );
        })}
        <path
          d={`M ${PLOT_X - 12} 70 h ${PLOT_W + 12}`}
          className="viz-line-soft"
          fill="none"
        />
      </g>
    </>
  );
}
