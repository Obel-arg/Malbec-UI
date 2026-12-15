import type { Meta, StoryObj } from "@storybook/react-vite";
import { LiveIndicator } from "../LiveIndicator/LiveIndicator";
import { Badge } from "../Badge/Badge";
import { Tile } from "../Tile/Tile";
import { Meter } from "./Meter";

/**
 * Small pieces of Salidas a la venta (Malbec Live): the occupancy `Meter` (4 px bar, ink grey, green from 90 %,
 * nothing without data), the `LiveIndicator` grape that replaces the red "live" dot inside a Badge, and the
 * glass `Tile` of the live view, two per row.
 *
 * ```tsx
 * <Meter value={72} />
 * <Badge variant="neutral"><LiveIndicator /><Badge.Text>En vivo</Badge.Text></Badge>
 * <Tile value="12.480" label="Vendidas" sub="a las 21:04" />
 * ```
 */
const meta = {
  title: "Components/Meter",
  component: Meter,
  tags: ["autodocs"],
  args: { value: 72 },
} satisfies Meta<typeof Meter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Occupancy: Story = {
  render: () => (
    <div className="ui:flex ui:flex-col ui:gap-3">
      <Meter value={18} />
      <Meter value={72} />
      <Meter value={94} />
      <Meter value={null} />
    </div>
  ),
  parameters: { docs: { source: { code: `<Meter value={occupancyPct} />` } } },
};

export const LiveBadge: Story = {
  render: () => (
    <Badge variant="neutral">
      <LiveIndicator />
      <Badge.Text>En vivo</Badge.Text>
    </Badge>
  ),
  parameters: {
    docs: {
      source: {
        code: `<Badge variant="neutral">
  <LiveIndicator />
  <Badge.Text>{t("live")}</Badge.Text>
</Badge>`,
      },
    },
  },
};

export const Tiles: Story = {
  render: () => (
    <div className="ui:grid ui:w-[420px] ui:grid-cols-2 ui:gap-2 ui:rounded-[20px] ui:bg-background-200 ui:p-4">
      <Tile value="1.240" label="Último tramo" sub="a las 21:04" />
      <Tile value="3 de 4" label="Funciones al 90 %" />
      <Tile value="$ 1.234.567.890" label="Recaudación" />
      <Tile value="00:42:10" label="Desde la apertura" />
    </div>
  ),
  parameters: { docs: { source: { code: `<Tile value="1.240" label="Último tramo" sub="a las 21:04" />` } } },
};
