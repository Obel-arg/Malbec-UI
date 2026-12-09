"use client";
/* eslint-disable react-refresh/only-export-components -- one module of chart primitives (constants + SVG parts), as charts.md asks */

import * as React from "react";
import { cn } from "../utils/cn";
import {
  AREA_ALPHAS,
  BAR_CAP_RADIUS,
  CHART_AXIS_TEXT,
  CHART_CROSSHAIR,
  CHART_GRID,
  CHART_GRID_DASH,
  CHART_GRID_DOT_WIDTH,
  CHART_SURFACE,
  CHART_TICK,
  DOTTED_CARD_CLASS,
  DOTTED_CARD_STYLE,
  SERIES_INK,
  SERIES_SINGLE_ALPHA,
  SHEEN_TOP_FACTOR,
  SINGLE_SHEEN_ID,
  sheenId,
  snapDotRowStart,
  snapToDotGrid,
  topCapPath,
} from "./chart-tokens";

// Plain values (inks, scales, chrome, class strings, path helpers) live in a module without
// "use client", so Server Components can import them from `malbec-ui/charts`. Re-exported here so
// every existing `chart-style` import keeps working.
export * from "./chart-tokens";

/**
 * Chart primitives of the Malbec suite (malbec-ux-ui `references/charts.md`, approved in Records
 * and ported to Publishing). Import them; don't copy them: two screens must not drift visually.
 *
 * Use them with Recharts:
 * - mount `<ChartMarkDefs />` once per screen, outside any `space-y-*` container;
 * - wrap each chart in `<ChartCard>` (dot field + embossed edge);
 * - paint marks with `seriesPaint(i)` / `SINGLE_SERIES_PAINT`, never the brand colour.
 */

export type ChartCardProps = React.ComponentProps<"div">;

/**
 * The chart block: a dot field with an embossed edge, covering chart, axes and legend. Inside an
 * ancestor with `overflow: hidden`, give the parent `-mx-4 px-4` so the outer ring isn't clipped.
 */
export const ChartCard = React.forwardRef<HTMLDivElement, ChartCardProps>(function ChartCard(
  { className, style, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      data-slot="chart-card"
      className={cn(DOTTED_CARD_CLASS, className)}
      style={{ ...DOTTED_CARD_STYLE, ...style }}
      {...rest}
    />
  );
});

// ---------------------------------------------------------------------------
// Marks: a soft vertical sheen, never a flat fill
// ---------------------------------------------------------------------------

/**
 * Gradient defs for every series. Mount ONCE per screen: `url(#…)` resolves per document, so all
 * charts share them. Keep it outside `space-y-*` containers (as a sibling it would add a margin).
 */
export function ChartMarkDefs() {
  const stops = [
    ...AREA_ALPHAS.map((alpha, index) => ({ id: sheenId(index), alpha })),
    { id: SINGLE_SHEEN_ID, alpha: SERIES_SINGLE_ALPHA },
  ];
  return (
    <svg aria-hidden width="0" height="0" style={{ position: "absolute", pointerEvents: "none" }}>
      <defs>
        {stops.map(({ id, alpha }) => (
          <linearGradient key={id} id={id} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={`rgb(${SERIES_INK})`} stopOpacity={alpha * SHEEN_TOP_FACTOR} />
            <stop offset="100%" stopColor={`rgb(${SERIES_INK})`} stopOpacity={alpha} />
          </linearGradient>
        ))}
      </defs>
    </svg>
  );
}

export interface StackedBarShapeOptions {
  /**
   * Pass through what a `<Cell>` (or the `<Bar>`) sets on each segment: `fillOpacity`, `opacity`,
   * `style`, `className` and event handlers (`onClick`, `onMouseEnter`, …). Off by default, so
   * existing charts render exactly as before.
   */
  cellProps?: boolean;
}

/** Props of a `Cell` that make sense on the segment's `<path>` (fill is always applied). */
const CELL_PASSTHROUGH = ["fillOpacity", "opacity", "style", "className"] as const;

function cellPassthrough(props: Record<string, unknown>): React.SVGProps<SVGPathElement> {
  const out: Record<string, unknown> = {};
  for (const key of CELL_PASSTHROUGH) if (props[key] !== undefined) out[key] = props[key];
  for (const [key, value] of Object.entries(props)) {
    if (/^on[A-Z]/.test(key) && typeof value === "function") out[key] = value;
  }
  return out as React.SVGProps<SVGPathElement>;
}

/**
 * `shape` for a stacked `Bar`: the rounded cap goes only on the top segment with a value > 0 in
 * that column (Recharts' `radius` would round the wrong one when the last series is 0).
 *
 * With `{ cellProps: true }` each segment keeps what its `<Cell>` sets (a dimmed `fillOpacity`, a
 * clickable `onClick` + `style={{ cursor: "pointer" }}`):
 *
 * ```tsx
 * <Bar dataKey="a" stackId="s" shape={makeStackedBarShape(keys, "a", { cellProps: true })}>
 *   {rows.map((row) => <Cell key={row.id} fillOpacity={row.dim ? 0.4 : undefined} onClick={() => open(row)} />)}
 * </Bar>
 * ```
 */
export function makeStackedBarShape(
  seriesKeys: readonly string[],
  seriesKey: string,
  options: StackedBarShapeOptions = {},
) {
  const topFirst = [...seriesKeys].reverse();
  const passCellProps = options.cellProps === true;
  return function StackedBarShape(raw: unknown): React.ReactElement {
    const props = (raw ?? {}) as Record<string, unknown>;
    const [x, y, w, h] = [props.x, props.y, props.width, props.height].map(Number);
    if (!Number.isFinite(x) || !Number.isFinite(y) || !(w > 0) || !(h > 0)) return <g />;
    const payload = props.payload as Record<string, unknown> | undefined;
    const topKey = topFirst.find((key) => Number(payload?.[key]) > 0);
    return (
      <path
        {...(passCellProps ? cellPassthrough(props) : undefined)}
        d={topCapPath(x, y, w, h, topKey === seriesKey ? BAR_CAP_RADIUS : 0)}
        fill={String(props.fill)}
        stroke={CHART_SURFACE}
        strokeWidth={2}
      />
    );
  };
}

// ---------------------------------------------------------------------------
// Grid lines, axis ticks and crosshair
// ---------------------------------------------------------------------------

type GridLineProps = Partial<Record<"x1" | "y1" | "x2" | "y2" | "x" | "y" | "width" | "height", number | string>>;

/**
 * A grid line drawn as a row of dots on the field's step. Pass it as `horizontal` / `vertical` of
 * `CartesianGrid` (and no `fill` there: the card already has the field). The baseline is skipped.
 */
export function DottedGridLine(props: GridLineProps) {
  const [x1, y1, x2, y2] = [props.x1, props.y1, props.x2, props.y2].map(Number);
  if (![x1, y1, x2, y2].every(Number.isFinite)) return <g />;
  const isHorizontal = y1 === y2;
  const baseline = isHorizontal ? Number(props.y) + Number(props.height) : Number(props.x);
  if (Number.isFinite(baseline) && Math.abs((isHorizontal ? y1 : x1) - baseline) < 1) return <g />;
  const row = snapToDotGrid(isHorizontal ? y1 : x1);
  return (
    <line
      fill="none"
      stroke={CHART_GRID}
      strokeDasharray={CHART_GRID_DASH}
      strokeLinecap="round"
      strokeWidth={CHART_GRID_DOT_WIDTH}
      x1={isHorizontal ? snapDotRowStart(x1) : row}
      x2={isHorizontal ? x2 : row}
      y1={isHorizontal ? row : snapDotRowStart(y1)}
      y2={isHorizontal ? row : y2}
    />
  );
}

/** Axis `tick` moved onto its dot row, so label and guide coincide. `format` is the screen's unit. */
export function makeDottedAxisTick(format: (value: number) => string) {
  return function DottedAxisTick(props: Record<string, unknown>): React.ReactElement {
    const x = Number(props.x);
    const y = Number(props.y);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return <g />;
    const vertical = props.orientation === "left" || props.orientation === "right" || props.orientation == null;
    const payload = props.payload as { value?: unknown } | undefined;
    return (
      <text
        dominantBaseline={vertical ? "central" : "hanging"}
        fill={CHART_AXIS_TEXT}
        fontSize={CHART_TICK.fontSize}
        textAnchor={(props.textAnchor as React.SVGProps<SVGTextElement>["textAnchor"]) ?? "end"}
        x={vertical ? x : snapToDotGrid(x)}
        y={vertical ? snapToDotGrid(y) : y}
      >
        {format(Number(payload?.value))}
      </text>
    );
  };
}

/**
 * Tooltip `cursor`: a dotted vertical line instead of Recharts' filled band. Bar charts pass the
 * band rect (`x/y/width/height`), line charts pass `points`; both are handled.
 */
export function CrosshairCursor(props: Record<string, unknown>): React.ReactElement | null {
  const points = props.points as Array<{ x: number; y: number }> | undefined;
  const first = points?.[0];
  const last = points?.[points.length - 1];
  const cx = first ? first.x : Number(props.x) + Number(props.width) / 2;
  const ys = first && last ? [first.y, last.y] : [Number(props.y), Number(props.y) + Number(props.height)];
  if (!Number.isFinite(cx) || !ys.every(Number.isFinite)) return null;
  return (
    <line
      stroke={CHART_CROSSHAIR}
      strokeDasharray={CHART_GRID_DASH}
      strokeLinecap="round"
      strokeWidth={CHART_GRID_DOT_WIDTH}
      x1={cx}
      x2={cx}
      y1={Math.min(...ys)}
      y2={Math.max(...ys)}
    />
  );
}
