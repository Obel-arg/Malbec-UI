import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  CHART_TICK,
  ChartCard,
  ChartMarkDefs,
  CrosshairCursor,
  DottedGridLine,
  REFERENCE_LABEL,
  REFERENCE_LINE_PROPS,
  SINGLE_LINE_DOT,
  SINGLE_LINE_PROPS,
  TOOLTIP_CARD_CLASS,
  legendSwatchStyle,
  makeDottedAxisTick,
  makeStackedBarShape,
  seriesPaint,
} from "./chart-style";
import { CHART_LABEL_INK, PCT_BLOCK_EMPTY, SINGLE_MARK_STYLE } from "../charts";
import { Donut } from "./Donut";
import { PctBlocks } from "./PctBlocks";

/**
 * Chart primitives of malbec-ux-ui (`references/charts.md`): two greys (warm for data, cold for
 * chrome), the dot-field card with an embossed edge, the sheen on every mark, the dotted grid and
 * the dotted crosshair. Brand colour is never data.
 *
 * ```tsx
 * <ChartMarkDefs /> // once per screen
 * <ChartCard>
 *   <ResponsiveContainer width="100%" height={240}>
 *     <BarChart data={data}>
 *       <CartesianGrid vertical={false} horizontal={DottedGridLine} />
 *       <Bar dataKey="tickets" fill={seriesPaint(0)} />
 *     </BarChart>
 *   </ResponsiveContainer>
 * </ChartCard>
 * ```
 */
const meta = {
  title: "Components/Charts",
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const SERIES = ["Venta general", "Preventa", "Invitaciones"] as const;
const data = [
  { mes: "Jul", "Venta general": 4200, Preventa: 1800, Invitaciones: 300 },
  { mes: "Ago", "Venta general": 5100, Preventa: 2100, Invitaciones: 0 },
  { mes: "Sep", "Venta general": 3900, Preventa: 2600, Invitaciones: 450 },
  { mes: "Oct", "Venta general": 6100, Preventa: 1200, Invitaciones: 380 },
];
const formatK = (value: number) => (value >= 1000 ? `${value / 1000}k` : String(value));

export const StackedBars: Story = {
  name: "Stacked bars",
  parameters: {
    docs: {
      source: {
        code: `import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  CHART_TICK, ChartCard, ChartMarkDefs, CrosshairCursor, DottedGridLine, TOOLTIP_CARD_CLASS,
  legendSwatchStyle, makeDottedAxisTick, makeStackedBarShape, seriesPaint,
} from "@obel-arg/malbec-ui";

const SERIES = ["Venta general", "Preventa", "Invitaciones"];

<>
  <ChartMarkDefs />
  <ChartCard className="w-[640px]">
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data}>
        <CartesianGrid vertical={false} horizontal={DottedGridLine} />
        <XAxis dataKey="mes" axisLine={false} tickLine={false} tick={CHART_TICK} />
        <YAxis axisLine={false} tickLine={false} tick={makeDottedAxisTick(formatK)} />
        <Tooltip cursor={<CrosshairCursor />} content={<TooltipCard />} />
        {SERIES.map((key, i) => (
          <Bar key={key} dataKey={key} stackId="a" barSize={48} fill={seriesPaint(i)}
            shape={makeStackedBarShape(SERIES, key)} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  </ChartCard>
</>`,
      },
    },
  },
  render: () => (
    <>
      <ChartMarkDefs />
      <ChartCard className="ui:w-[640px]">
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={data}>
            <CartesianGrid vertical={false} horizontal={DottedGridLine} />
            <XAxis dataKey="mes" axisLine={false} tickLine={false} tick={CHART_TICK} />
            <YAxis axisLine={false} tickLine={false} tick={makeDottedAxisTick(formatK)} />
            <Tooltip
              cursor={<CrosshairCursor />}
              content={({ active, payload, label }) =>
                active && payload?.length ? (
                  <div className={TOOLTIP_CARD_CLASS}>
                    <p className="ui:mb-1.5 ui:text-[12px] ui:font-semibold ui:text-malbec-ink">{label}</p>
                    {payload.map((entry) => (
                      <p key={String(entry.dataKey)} className="ui:flex ui:items-center ui:gap-2 ui:text-[12px] ui:text-malbec-icon">
                        <span
                          className="ui:size-2 ui:rounded-[2px]"
                          style={legendSwatchStyle(SERIES.indexOf(entry.dataKey as (typeof SERIES)[number]))}
                        />
                        {String(entry.dataKey)}: {entry.value}
                      </p>
                    ))}
                  </div>
                ) : null
              }
            />
            {SERIES.map((key, i) => (
              <Bar
                key={key}
                dataKey={key}
                stackId="a"
                barSize={48}
                fill={seriesPaint(i)}
                shape={makeStackedBarShape(SERIES, key)}
                isAnimationActive={false}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
        <div className="ui:mt-4 ui:flex ui:gap-4">
          {SERIES.map((key, i) => (
            <span key={key} className="ui:flex ui:items-center ui:gap-2 ui:text-[12px] ui:text-malbec-icon">
              <span className="ui:size-2.5 ui:rounded-[2px]" style={legendSwatchStyle(i)} />
              {key}
            </span>
          ))}
        </div>
      </ChartCard>
    </>
  ),
};

const MONTHS = data.map((row) => row.mes);

export const StackedBarsWithCells: Story = {
  name: "Stacked bars with Cell props",
  parameters: {
    docs: {
      description: {
        story:
          "`makeStackedBarShape(keys, key, { cellProps: true })` keeps what each `<Cell>` sets: here the selected month stays full and the rest dim, and every column is clickable.",
      },
      source: {
        code: `import { Bar, BarChart, Cell, ResponsiveContainer, XAxis } from "recharts";
import { CHART_TICK, ChartCard, ChartMarkDefs, makeStackedBarShape, seriesPaint } from "@obel-arg/malbec-ui";

const [selected, setSelected] = useState("Sep");

<>
  <ChartMarkDefs />
  <ChartCard className="w-[640px]">
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data}>
        <XAxis dataKey="mes" axisLine={false} tickLine={false} tick={CHART_TICK} />
        {SERIES.map((key, i) => (
          <Bar key={key} dataKey={key} stackId="a" barSize={48} fill={seriesPaint(i)}
            shape={makeStackedBarShape(SERIES, key, { cellProps: true })}>
            {data.map((row) => (
              <Cell key={row.mes}
                fillOpacity={row.mes === selected ? undefined : 0.4}
                style={{ cursor: "pointer" }}
                onClick={() => setSelected(row.mes)} />
            ))}
          </Bar>
        ))}
      </BarChart>
    </ResponsiveContainer>
  </ChartCard>
</>`,
      },
    },
  },
  render: function Render() {
    const [selected, setSelected] = useState("Sep");
    return (
      <>
        <ChartMarkDefs />
        <ChartCard className="ui:w-[640px]">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={data}>
              <XAxis dataKey="mes" axisLine={false} tickLine={false} tick={CHART_TICK} />
              {SERIES.map((key, i) => (
                <Bar
                  key={key}
                  dataKey={key}
                  stackId="a"
                  barSize={48}
                  fill={seriesPaint(i)}
                  shape={makeStackedBarShape(SERIES, key, { cellProps: true })}
                  isAnimationActive={false}
                >
                  {MONTHS.map((mes) => (
                    <Cell
                      key={mes}
                      fillOpacity={mes === selected ? undefined : 0.4}
                      style={{ cursor: "pointer" }}
                      onClick={() => setSelected(mes)}
                    />
                  ))}
                </Bar>
              ))}
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </>
    );
  },
};

const weekly = [
  { semana: "S1", activos: 38 },
  { semana: "S2", activos: 42 },
  { semana: "S3", activos: 35 },
  { semana: "S4", activos: 47 },
  { semana: "S5", activos: 44 },
  { semana: "S6", activos: 51 },
];
const MEDIAN = 43;

export const LineWithReference: Story = {
  name: "Single line with a reference",
  parameters: {
    docs: {
      description: {
        story:
          "A single data line in the warm ink (`SINGLE_LINE_PROPS`, `SINGLE_LINE_DOT`) and a reference line (median, average, target) in the cold chrome ink (`REFERENCE_LINE_PROPS`, `REFERENCE_LABEL`). `REFERENCE_MARK_PROPS` is the lighter per-bucket reference; `REFERENCE_CAPTION` styles a caption under the value.",
      },
      source: {
        code: `import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  CHART_TICK, ChartCard, CrosshairCursor, DottedGridLine, REFERENCE_LABEL, REFERENCE_LINE_PROPS,
  SINGLE_LINE_DOT, SINGLE_LINE_PROPS, makeDottedAxisTick,
} from "@obel-arg/malbec-ui";

<ChartCard className="w-[640px]">
  <ResponsiveContainer width="100%" height={220}>
    <LineChart data={weekly} margin={{ top: 8, right: 56, bottom: 0, left: 0 }}>
      <CartesianGrid vertical={false} horizontal={DottedGridLine} />
      <XAxis dataKey="semana" axisLine={false} tickLine={false} tick={CHART_TICK} />
      <YAxis axisLine={false} tickLine={false} tick={makeDottedAxisTick(String)} width={36} />
      <Tooltip cursor={<CrosshairCursor />} />
      <ReferenceLine y={median} {...REFERENCE_LINE_PROPS}
        label={{ value: \`Mediana \${median}\`, position: "right", ...REFERENCE_LABEL }} />
      <Line dataKey="activos" type="monotone" {...SINGLE_LINE_PROPS} dot={SINGLE_LINE_DOT} />
    </LineChart>
  </ResponsiveContainer>
</ChartCard>`,
      },
    },
  },
  render: () => (
    <ChartCard className="ui:w-[640px]">
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={weekly} margin={{ top: 8, right: 56, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} horizontal={DottedGridLine} />
          <XAxis dataKey="semana" axisLine={false} tickLine={false} tick={CHART_TICK} />
          <YAxis axisLine={false} tickLine={false} tick={makeDottedAxisTick(String)} width={36} />
          <Tooltip cursor={<CrosshairCursor />} />
          <ReferenceLine
            y={MEDIAN}
            {...REFERENCE_LINE_PROPS}
            label={{ value: `Mediana ${MEDIAN}`, position: "right", ...REFERENCE_LABEL }}
          />
          <Line dataKey="activos" type="monotone" {...SINGLE_LINE_PROPS} dot={SINGLE_LINE_DOT} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  ),
};

const vendors = [
  { label: "Producción", value: 4200 },
  { label: "Sonido", value: 2100 },
  { label: "Seguridad", value: 1300 },
  { label: "Catering", value: 700 },
  { label: "Transporte", value: 500 },
];

export const DonutChart: Story = {
  name: "Donut",
  parameters: {
    docs: {
      source: {
        code: `import { ChartCard, ChartMarkDefs, Donut, legendSwatchStyle } from "@obel-arg/malbec-ui";

<>
  <ChartMarkDefs />
  <ChartCard className="flex items-center gap-6">
    <Donut data={vendors} total="US$ 8.800" caption="Gastos" />
    <ul>
      {vendors.map((v, i) => (
        <li key={v.label}>
          <span style={legendSwatchStyle(i)} /> {v.label}
        </li>
      ))}
    </ul>
  </ChartCard>
</>`,
      },
    },
  },
  render: () => (
    <>
      <ChartMarkDefs />
      <ChartCard className="ui:flex ui:items-center ui:gap-6">
        <Donut data={vendors} total="US$ 8.800" caption="Gastos" />
        <ul className="ui:space-y-2">
          {vendors.map((vendor, i) => (
            <li key={vendor.label} className="ui:flex ui:items-center ui:gap-2 ui:text-[12px] ui:text-malbec-icon">
              <span className="ui:size-2.5 ui:rounded-[3px]" style={legendSwatchStyle(i)} />
              {vendor.label}
            </li>
          ))}
        </ul>
      </ChartCard>
    </>
  ),
};

export const PercentBlocks: Story = {
  name: "PctBlocks",
  parameters: {
    docs: {
      source: {
        code: `import { PctBlocks } from "@obel-arg/malbec-ui";

<PctBlocks value={44} />
<PctBlocks value={100} />
<PctBlocks value={130} /> // over a cap (budget, CPA): all 10 blocks in red (state)
<PctBlocks value={350} over="good" /> // over a minimum (ROAS ≥ 3x): a goal beaten, no red`,
      },
    },
  },
  render: () => (
    <div className="ui:flex ui:flex-col ui:gap-3 ui:text-[12px] ui:text-malbec-icon">
      {[0, 44, 100, 130].map((value) => (
        <div key={value} className="ui:flex ui:items-center ui:gap-3">
          <PctBlocks value={value} />
          <span className="ui:tabular-nums">{value}%</span>
        </div>
      ))}
      <div className="ui:flex ui:items-center ui:gap-3">
        <PctBlocks value={350} over="good" />
        <span className="ui:tabular-nums">350% (over="good")</span>
      </div>
    </div>
  ),
};

const usage = [
  { label: "Shows", value: 82 },
  { label: "Costos", value: 47 },
  { label: "Reportes", value: 12 },
];

/**
 * Plain chart values from `@obel-arg/malbec-ui/charts`: no React and no `"use client"`, so a Server
 * Component can paint marks with them (a bar inside a table row) without a client boundary.
 */
export const ServerSafeValues: Story = {
  name: "Server-safe values (malbec-ui/charts)",
  parameters: {
    docs: {
      source: {
        code: `// app/usage/page.tsx (a Server Component)
import { CHART_LABEL_INK, PCT_BLOCK_EMPTY, SINGLE_MARK_STYLE } from "@obel-arg/malbec-ui/charts";

<ul>
  {usage.map((row) => (
    <li key={row.label} className="flex items-center gap-3">
      <span className="w-20">{row.label}</span>
      <span className="h-2 w-40 rounded-[3px]" style={{ background: PCT_BLOCK_EMPTY }}>
        <span className="block h-full rounded-[3px]" style={{ ...SINGLE_MARK_STYLE, width: \`\${row.value}%\` }} />
      </span>
      <span style={{ color: CHART_LABEL_INK }}>{row.value}%</span>
    </li>
  ))}
</ul>`,
      },
    },
  },
  render: () => (
    <ul className="ui:space-y-2 ui:text-[12px] ui:text-malbec-icon">
      {usage.map((row) => (
        <li key={row.label} className="ui:flex ui:items-center ui:gap-3">
          <span className="ui:w-20">{row.label}</span>
          <span className="ui:h-2 ui:w-40 ui:rounded-[3px]" style={{ background: PCT_BLOCK_EMPTY }}>
            <span className="ui:block ui:h-full ui:rounded-[3px]" style={{ ...SINGLE_MARK_STYLE, width: `${row.value}%` }} />
          </span>
          <span className="ui:tabular-nums" style={{ color: CHART_LABEL_INK }}>
            {row.value}%
          </span>
        </li>
      ))}
    </ul>
  ),
};
