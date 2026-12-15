import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";
import { Button } from "../Button/Button";
import { RollingDigits } from "./RollingDigits";
import { SlotNumber } from "./SlotNumber";

/**
 * Numbers that change in place (Salidas a la venta, Malbec Live). `SlotNumber` spins its digits like a slot
 * machine and stops them left to right; places the number didn't have open up slowly so the rest never
 * jumps. `RollingDigits` drops each changed digit into place, for a countdown clock. Pass the number already
 * formatted. With reduced motion they change without animating.
 *
 * ```tsx
 * <SlotNumber text={formatInt(sold)} />
 * <RollingDigits text={String(minutes).padStart(2, "0")} />
 * ```
 */
const meta = {
  title: "Components/SlotNumber",
  component: SlotNumber,
  tags: ["autodocs"],
  args: { text: "12.480" },
} satisfies Meta<typeof SlotNumber>;

export default meta;
type Story = StoryObj<typeof meta>;

const fmt = (n: number) => n.toLocaleString("es-AR");

export const Slot: Story = {
  render: () => {
    const [value, setValue] = React.useState(9_871);
    return (
      <div className="ui:flex ui:items-center ui:gap-6">
        <p className="ui:text-[56px] ui:font-normal ui:tabular-nums ui:tracking-[-2.2px] ui:text-malbec-ink">
          <SlotNumber text={fmt(value)} />
        </p>
        <Button variant="outline" onClick={() => setValue((v) => v + 137 + Math.floor(Math.random() * 400))}>
          Nuevo corte
        </Button>
      </div>
    );
  },
  parameters: { docs: { source: { code: `<p className="text-[56px] font-normal tabular-nums"><SlotNumber text={formatInt(sold)} /></p>` } } },
};

export const Countdown: Story = {
  render: () => {
    const [s, setS] = React.useState(3 * 3600 + 59 * 60 + 58);
    React.useEffect(() => {
      const id = window.setInterval(() => setS((v) => Math.max(0, v - 1)), 1000);
      return () => window.clearInterval(id);
    }, []);
    const pad = (n: number) => String(n).padStart(2, "0");
    const units: [number, string][] = [
      [Math.floor(s / 3600), "h"],
      [Math.floor(s / 60) % 60, "min"],
      [s % 60, "s"],
    ];
    return (
      <p className="ui:flex ui:items-baseline ui:text-[50px] ui:font-normal ui:leading-[1.2] ui:tracking-[-2.2px] ui:text-malbec-ink">
        {units.map(([value, label]) => (
          <span key={label} className="ui:inline-flex ui:items-baseline">
            <RollingDigits text={pad(value)} />
            <span className="ui:ml-1 ui:mr-3.5 ui:text-[15px] ui:tracking-normal ui:text-malbec-muted-text">{label}</span>
          </span>
        ))}
      </p>
    );
  },
  parameters: { docs: { source: { code: `<RollingDigits text={String(minutes).padStart(2, "0")} />` } } },
};
