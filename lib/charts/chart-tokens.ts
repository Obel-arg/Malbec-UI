import type { CSSProperties } from "react";

/**
 * Plain values of the chart style (malbec-ux-ui `references/charts.md`): inks, scales, chrome,
 * class strings and path helpers. No `"use client"` and no React at runtime, so a Server Component
 * gets real values from here (`malbec-ui/charts` or the barrel) instead of client references.
 * The React parts (`ChartCard`, `ChartMarkDefs`, grid line, ticks, crosshair) live in
 * `chart-style.tsx`, which re-exports everything in this module.
 */

// ---------------------------------------------------------------------------
// Two greys, and the difference matters
// ---------------------------------------------------------------------------

/** Cold grey (`#3f3f46`, malbec-icon): chrome and text — grid, crosshair, labels, dot field. Never data. */
export const CHART_INK = "63, 63, 70";
/** Warm grey (background-300 family at the ink's lightness): data marks only. */
export const SERIES_INK = "72, 67, 61";

/** Series scale, deepest first: the biggest entity reads strongest and the long tail fades. */
export const AREA_ALPHAS = [0.92, 0.7, 0.52, 0.36, 0.24, 0.16, 0.11, 0.07] as const;
export const AREA_PALETTE = AREA_ALPHAS.map((alpha) => `rgba(${SERIES_INK}, ${alpha})`);
/** Four-step scale for maps (territories). */
export const TERRITORY_COLOR_SCALE = [0.88, 0.62, 0.38, 0.18].map(
  (alpha) => `rgba(${SERIES_INK}, ${alpha})`,
);
/** Marks with no identity (a single series, bars inside a table). */
export const SERIES_SINGLE = `rgba(${SERIES_INK}, 0.55)`;
/** Empty block of `PctBlocks`. */
export const PCT_BLOCK_EMPTY = `rgba(${SERIES_INK}, 0.07)`;
/** State (> 100% of budget), never a series identity. */
export const OVER_BUDGET = "var(--color-malbec-over-budget)";

/** Flat colour of entity `index`: same entity, same tone in chart, legend and table. */
export function areaColor(index: number): string {
  return AREA_PALETTE[index % AREA_PALETTE.length];
}

// ---------------------------------------------------------------------------
// Chrome
// ---------------------------------------------------------------------------

export const PLOT_DOT_RADIUS = 1;
export const PLOT_DOT_STEP = 8;
export const PLOT_DOT_OPACITY = 0.05;
export const CHART_GRID_DOT_WIDTH = 2 * PLOT_DOT_RADIUS;
/** `strokeDasharray` + `strokeLinecap="round"` = one dot every 8px, the dot field's step. */
export const CHART_GRID_DASH = `0 ${PLOT_DOT_STEP}`;
export const CHART_GRID = `rgba(${CHART_INK}, 0.28)`;
export const CHART_CROSSHAIR = `rgba(${CHART_INK}, 0.45)`;
export const CHART_LABEL_INK = `rgba(${CHART_INK}, 0.92)`;
export const CHART_HOVER_FILL = `rgba(${CHART_INK}, 0.04)`;
export const CHART_AXIS_TEXT = "var(--color-malbec-muted-text, #8c8c94)";
/** Air between stacked segments: painted with the surface, not drawn as a border. */
export const CHART_SURFACE = "var(--color-background-100)";
export const CHART_TICK = { fill: CHART_AXIS_TEXT, fontSize: 11 } as const;

// ---------------------------------------------------------------------------
// The card: dot field + embossed edge (not a design-system Card)
// ---------------------------------------------------------------------------

/** Paddings are multiples of `PLOT_DOT_STEP` on purpose: they keep the grid on the field's dots. */
export const DOTTED_CARD_CLASS =
  "ui:rounded-2xl ui:border ui:border-white ui:shadow-[0_0_0_1px_var(--color-background-200)] ui:px-4 ui:pb-4 ui:pt-6";
export const DOTTED_CARD_STYLE: CSSProperties = {
  backgroundImage: `radial-gradient(circle at 50% 50%, rgba(${CHART_INK}, ${PLOT_DOT_OPACITY}) 0 ${PLOT_DOT_RADIUS}px, transparent ${PLOT_DOT_RADIUS}px)`,
  backgroundSize: `${PLOT_DOT_STEP}px ${PLOT_DOT_STEP}px`,
};

/** The tooltip card (white is allowed here: the spec's only white surface besides light edges). */
export const TOOLTIP_CARD_CLASS =
  "ui:min-w-[168px] ui:rounded-[10px] ui:border ui:border-background-300 ui:bg-white ui:px-3 ui:py-2.5 ui:shadow-[0_10px_26px_-14px_rgba(26,26,31,0.28)]";

// ---------------------------------------------------------------------------
// Marks: a soft vertical sheen, never a flat fill
// ---------------------------------------------------------------------------

/** Opacity of the top stop, relative to the tone. Same factor for every series keeps the ranking. */
export const SHEEN_TOP_FACTOR = 0.82;
/** Tone of a single series as a number (`SERIES_SINGLE` is this alpha over `SERIES_INK`). */
export const SERIES_SINGLE_ALPHA = 0.55;
export const sheenId = (index: number) => `malbec-chart-sheen-${index % AREA_ALPHAS.length}`;
export const SINGLE_SHEEN_ID = "malbec-chart-sheen-single";

/** SVG `fill` of series `index` (needs `<ChartMarkDefs />`). The palette cycles explicitly. */
export const seriesPaint = (index: number) => `url(#${sheenId(index)})`;
/** SVG `fill` for a single-series chart: the tone carries no identity. */
export const SINGLE_SERIES_PAINT = `url(#${SINGLE_SHEEN_ID})`;

const sheenGradient = (alpha: number) =>
  `linear-gradient(to bottom, rgba(${SERIES_INK}, ${alpha * SHEEN_TOP_FACTOR}), rgba(${SERIES_INK}, ${alpha}))`;

/** CSS twin of `seriesPaint`, for legend swatches and tooltip dots. */
export function legendSwatchStyle(index: number): CSSProperties {
  return { backgroundImage: sheenGradient(AREA_ALPHAS[index % AREA_ALPHAS.length]) };
}
/** CSS twin of `SINGLE_SERIES_PAINT`, for non-SVG marks (progress blocks, swatches). */
export const SINGLE_MARK_STYLE: CSSProperties = { backgroundImage: sheenGradient(SERIES_SINGLE_ALPHA) };

/** Corner radius of a bar's cap (charts.md §4). */
export const BAR_CAP_RADIUS = 5;

/** Rectangle with rounded TOP corners (`r <= 0` gives a plain rectangle). */
export function topCapPath(x: number, y: number, w: number, h: number, r: number = BAR_CAP_RADIUS): string {
  if (r <= 0) return `M${x} ${y} h${w} v${h} h${-w} Z`;
  const rr = Math.min(r, h, w / 2);
  return `M${x} ${y + h} V${y + rr} Q${x} ${y} ${x + rr} ${y} H${x + w - rr} Q${x + w} ${y} ${x + w} ${y + rr} V${y + h} Z`;
}

/** Horizontal bar with rounded RIGHT corners, the mirror of {@link topCapPath}. */
export function rightCapPath(x: number, y: number, w: number, h: number, r: number = BAR_CAP_RADIUS): string {
  if (r <= 0) return `M${x} ${y} h${w} v${h} h${-w} Z`;
  const rr = Math.min(r, w, h / 2);
  return `M${x} ${y} H${x + w - rr} Q${x + w} ${y} ${x + w} ${y + rr} V${y + h - rr} Q${x + w} ${y + h} ${x + w - rr} ${y + h} H${x} Z`;
}

// ---------------------------------------------------------------------------
// Grid aligned to the dot field
// ---------------------------------------------------------------------------

const PHASE = PLOT_DOT_STEP / 2;
/** Snap a position to the nearest row/column of the dot field (at most half a step away). */
export const snapToDotGrid = (value: number) =>
  Math.round((value - PHASE) / PLOT_DOT_STEP) * PLOT_DOT_STEP + PHASE;
/** Snap the START of a row upwards, so its first dot stays inside the plot. */
export const snapDotRowStart = (value: number) =>
  Math.ceil((value - PHASE) / PLOT_DOT_STEP) * PLOT_DOT_STEP + PHASE;

// ---------------------------------------------------------------------------
// Reference lines (median, average, target): chrome, so the cold ink — never data ink, never brand
// ---------------------------------------------------------------------------

/** A reference across the whole plot (a month's median, a target). */
export const REFERENCE_LINE_STROKE = `rgb(${CHART_INK})`;
export const REFERENCE_LINE_DASH = "6 4";
export const REFERENCE_LINE_WIDTH = 1.25;
/** Spread on Recharts' `<ReferenceLine>` or on a plain SVG `<line>`. */
export const REFERENCE_LINE_PROPS = {
  stroke: REFERENCE_LINE_STROKE,
  strokeDasharray: REFERENCE_LINE_DASH,
  strokeWidth: REFERENCE_LINE_WIDTH,
} as const;

/** A lighter reference drawn per bucket, beside its marks (each day's median over its bars). */
export const REFERENCE_MARK_STROKE = `rgba(${CHART_INK}, 0.55)`;
export const REFERENCE_MARK_DASH = "3 3";
export const REFERENCE_MARK_WIDTH = 1.5;
export const REFERENCE_MARK_PROPS = {
  stroke: REFERENCE_MARK_STROKE,
  strokeDasharray: REFERENCE_MARK_DASH,
  strokeWidth: REFERENCE_MARK_WIDTH,
} as const;

/** The value written at the end of a reference line. */
export const REFERENCE_LABEL = { fill: CHART_LABEL_INK, fontSize: 11.5, fontWeight: 600 } as const;
/** The caption under that value (what the line is: "median of the month"). */
export const REFERENCE_CAPTION = { fill: CHART_AXIS_TEXT, fontSize: 10.5 } as const;

// ---------------------------------------------------------------------------
// A single data line (trend, sparkline): warm ink, it carries no identity
// ---------------------------------------------------------------------------

export const SINGLE_LINE_STROKE = `rgba(${SERIES_INK}, 0.6)`;
export const SINGLE_LINE_WIDTH = 1.5;
/** Spread on Recharts' `<Line>` or on an SVG `<polyline>` / `<path>`. */
export const SINGLE_LINE_PROPS = {
  fill: "none",
  stroke: SINGLE_LINE_STROKE,
  strokeWidth: SINGLE_LINE_WIDTH,
  strokeLinejoin: "round",
} as const;
/** The points of a single line: `dot={SINGLE_LINE_DOT}` on `<Line>`, or spread on a `<circle>`. */
export const SINGLE_LINE_DOT = { r: 2, fill: `rgba(${SERIES_INK}, 0.7)`, strokeWidth: 0 } as const;
