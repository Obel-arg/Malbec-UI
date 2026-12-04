import type { Meta, StoryObj } from "@storybook/react-vite";
import { FactList } from "./FactList";
import { StatusHistory } from "./StatusHistory";
import { StatusIndicator } from "./StatusIndicator";

/**
 * Service status, from the Malbec Platform console: the state of a service, its history by period
 * and a few facts. Colours come from the `--color-malbec-status-*` tokens and never go alone.
 *
 * ```tsx
 * <StatusIndicator state="warn" />
 * <StatusHistory points={points} aria-label="Disponibilidad de las últimas 24 horas" startLabel="hace 24 h" endLabel="ahora" />
 * <FactList items={[{ label: "Latencia p95", value: "180 ms" }]} />
 * ```
 */
const meta = {
  title: "Components/Status",
  component: StatusIndicator,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  args: { state: "ok" },
  argTypes: { state: { control: "inline-radio", options: ["ok", "warn", "down", "unknown"] } },
} satisfies Meta<typeof StatusIndicator>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Indicator: Story = {
  parameters: {
    docs: { source: { code: `import { StatusIndicator } from "@obel-arg/malbec-ui";

<StatusIndicator state="ok" />` } },
  },
};

const STATES = ["ok", "ok", "ok", "ok", "warn", "ok", "ok", "ok", "ok", "down", "down", "ok", "ok", "ok", "unknown", "ok", "ok", "ok", "ok", "ok", "ok", "warn", "ok", "ok"] as const;
const POINTS = STATES.map((state, i) => ({ key: String(i), state, label: `${String(i).padStart(2, "0")}:00` }));

export const History: Story = {
  render: () => (
    <div style={{ width: 360 }}>
      <StatusHistory points={POINTS} caption="Disponibilidad de las últimas 24 horas" aria-label="Disponibilidad de las últimas 24 horas" startLabel="hace 24 h" endLabel="ahora" />
    </div>
  ),
  parameters: {
    docs: { source: { code: `import { StatusHistory } from "@obel-arg/malbec-ui";

<StatusHistory
  points={points} // [{ key: "2026-12-04T10:00", state: "ok", label: "10:00 · 100 %" }, …]
  caption="Disponibilidad de las últimas 24 horas"
  aria-label="Disponibilidad de las últimas 24 horas"
  startLabel="hace 24 h"
  endLabel="ahora"
/>` } },
  },
};

export const Facts: Story = {
  render: () => (
    <div style={{ width: 280 }}>
      <FactList items={[{ label: "Latencia p95", value: "180 ms" }, { label: "Errores", value: "0,2 %" }, { label: "Último éxito", value: "04/12 16:40" }]} />
    </div>
  ),
  parameters: {
    docs: { source: { code: `import { FactList } from "@obel-arg/malbec-ui";

<FactList
  items={[
    { label: "Latencia p95", value: "180 ms" },
    { label: "Errores", value: "0,2 %" },
    { label: "Último éxito", value: "04/12 16:40" },
  ]}
/>` } },
  },
};
