import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";
import { Button } from "../Button/Button";
import { GlowBackdrop } from "../GlowBackdrop/GlowBackdrop";
import { DotSpiral } from "./DotSpiral";

/**
 * The dot spiral of Salidas a la venta (Malbec Live). Without `value` it is a loader that fills from the
 * centre, shows the Malbec grape and goes back, in a loop. With `value` it lights that part of `total`,
 * centre outwards, and each increase beats. When the first value arrives with the loader on screen, the
 * loader settles into it.
 *
 * ```tsx
 * <DotSpiral total={45000} className="ui:size-64" />            // loader
 * <DotSpiral total={45000} value={32400} className="ui:size-64" /> // live
 * ```
 */
const meta = {
  title: "Components/DotSpiral",
  component: DotSpiral,
  tags: ["autodocs"],
  args: { total: 45000, className: "ui:size-64" },
} satisfies Meta<typeof DotSpiral>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Loader: Story = {
  parameters: { docs: { source: { code: `<DotSpiral total={45000} className="ui:size-64" />` } } },
};

export const Live: Story = {
  args: { value: 32400 },
  parameters: { docs: { source: { code: `<DotSpiral total={45000} value={32400} className="ui:size-64" />` } } },
};

/** Opens with the loader on screen, then each sale cut beats. */
export const Opening: Story = {
  render: () => {
    const [value, setValue] = React.useState<number | undefined>(undefined);
    return (
      <div className="ui:flex ui:items-center ui:gap-6">
        <DotSpiral total={45000} value={value} className="ui:size-64" />
        <div className="ui:flex ui:flex-col ui:gap-2">
          <Button variant="outline" onClick={() => setValue((v) => Math.min(45000, (v ?? 0) + 4200))}>
            Nuevo corte
          </Button>
          <Button variant="outline" onClick={() => setValue(undefined)}>
            Volver al loader
          </Button>
        </div>
      </div>
    );
  },
  parameters: {
    docs: {
      source: {
        code: `const [sold, setSold] = useState<number | undefined>();

<DotSpiral total={45000} value={sold} className="ui:size-64" />`,
      },
    },
  },
};

/** On a dark TV: light dots, more contrast between off and on. */
export const OnDark: Story = {
  args: { value: 32400, tone: "dark" },
  render: (args) => (
    <div className="ui:rounded-[14px] ui:bg-malbec-ink ui:p-6">
      <DotSpiral {...args} />
    </div>
  ),
  parameters: { docs: { source: { code: `<DotSpiral total={45000} value={32400} tone="dark" className="ui:size-64" />` } } },
};

/** The halo of GlowBackdrop follows the loader through `--fill`, without re-rendering. */
export const WithGlow: Story = {
  render: () => {
    const ref = React.useRef<HTMLDivElement>(null);
    return (
      <div ref={ref} className="ui:relative ui:isolate ui:w-[560px] ui:overflow-hidden ui:rounded-[20px] ui:bg-background-200 ui:p-6">
        <GlowBackdrop />
        <DotSpiral
          total={45000}
          className="ui:size-52"
          onProgress={(p) => ref.current?.style.setProperty("--fill", p.toFixed(3))}
        />
      </div>
    );
  },
  parameters: {
    docs: {
      source: {
        code: `const card = useRef<HTMLDivElement>(null);

<div ref={card} className="relative isolate overflow-hidden rounded-[20px]">
  <GlowBackdrop />
  <DotSpiral total={45000} onProgress={(p) => card.current?.style.setProperty("--fill", p.toFixed(3))} />
</div>`,
      },
    },
  },
};
