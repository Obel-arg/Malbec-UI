import type { Meta, StoryObj } from "@storybook/react-vite";
import { Fragment } from "react";
import { Select, type SelectProps } from "./Select";

/**
 * [Radix Select](https://www.radix-ui.com/primitives/docs/components/select) with Malbec styling.
 *
 * ```tsx
 * <Select defaultValue="a">
 *   <Select.Trigger aria-label="Example">
 *     <Select.Value placeholder="Choose an option" />
 *   </Select.Trigger>
 *   <Select.Content>
 *     <Select.Item value="a">Option A</Select.Item>
 *   </Select.Content>
 * </Select>
 * ```
 */
const meta: Meta<SelectProps> = {
  title: "Components/Select",
  component: Select,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Select } from "@obel-arg/malbec-ui";

<Select defaultValue="a">
  <Select.Trigger aria-label="Example select">
    <Select.Value placeholder="Choose an option" />
  </Select.Trigger>
  <Select.Content>
    <Select.Item value="a">Option A</Select.Item>
    <Select.Item value="b">Option B</Select.Item>
    <Select.Item value="c">Option C</Select.Item>
  </Select.Content>
</Select>`,
      },
    },
  },
  render: () => (
    <div className="ui:w-72">
      <Select defaultValue="a">
        <Select.Trigger aria-label="Example select">
          <Select.Value placeholder="Choose an option" />
        </Select.Trigger>
        <Select.Content>
          <Select.Item value="a">Option A</Select.Item>
          <Select.Item value="b">Option B</Select.Item>
          <Select.Item value="c">Option C</Select.Item>
        </Select.Content>
      </Select>
    </div>
  ),
};

const statesGrid =
  "malbec-font-sans ui:grid ui:grid-cols-[auto_18rem] ui:items-center ui:gap-x-6 ui:gap-y-4";
const stateCaption = "ui:text-muted-medium ui:text-text-default-muted";

export const States: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Select } from "@obel-arg/malbec-ui";

<Select defaultValue="a">
  <Select.Trigger aria-label="Example select">
    <Select.Value placeholder="Choose an option" />
  </Select.Trigger>
  <Select.Content>
    <Select.Item value="a">Option A</Select.Item>
    <Select.Item value="b">Option B</Select.Item>
    <Select.Item value="c">Option C</Select.Item>
  </Select.Content>
</Select>

<Select>
  <Select.Trigger aria-label="Example select">
    <Select.Value placeholder="Choose an option" />
  </Select.Trigger>
  …
</Select>

<Select disabled>
  <Select.Trigger aria-label="Example select">
    <Select.Value placeholder="Choose an option" />
  </Select.Trigger>
  …
</Select>

<Select>
  <Select.Trigger aria-invalid aria-label="Example select">
    <Select.Value placeholder="Choose an option" />
  </Select.Trigger>
  …
</Select>`,
      },
    },
  },
  render: () => (
    <div className={statesGrid}>
      {(
        [
          ["Selected", { defaultValue: "a" }, false],
          ["Placeholder", {}, false],
          ["Disabled", { disabled: true }, false],
          ["Invalid", {}, true],
        ] as const
      ).map(([label, rootProps, invalid]) => (
        <Fragment key={label}>
          <span className={stateCaption}>{label}</span>
          <Select {...rootProps}>
            <Select.Trigger aria-invalid={invalid || undefined} aria-label={label}>
              <Select.Value placeholder="Choose an option" />
            </Select.Trigger>
            <Select.Content>
              <Select.Item value="a">Option A</Select.Item>
              <Select.Item value="b">Option B</Select.Item>
              <Select.Item value="c">Option C</Select.Item>
            </Select.Content>
          </Select>
        </Fragment>
      ))}
    </div>
  ),
};

export const LongLabel: Story = {
  name: "Long label · truncates with an ellipsis",
  parameters: {
    docs: {
      description: {
        story:
          "A text value longer than the trigger ends in “…” instead of pushing the chevron out. A value with element children (icon + text) keeps its flex row instead.",
      },
      source: {
        code: `import { Select } from "@obel-arg/malbec-ui";

<Select defaultValue="movistar">
  <Select.Trigger className="w-48" aria-label="Show">
    <Select.Value placeholder="Choose a show" />
  </Select.Trigger>
  <Select.Content>
    <Select.Item value="movistar">13/11/2026 · Movistar Arena · Buenos Aires</Select.Item>
    <Select.Item value="luna">15/11/2026 · Luna Park</Select.Item>
  </Select.Content>
</Select>`,
      },
    },
  },
  render: () => (
    <Select defaultValue="movistar">
      <Select.Trigger className="ui:w-48" aria-label="Show">
        <Select.Value placeholder="Choose a show" />
      </Select.Trigger>
      <Select.Content>
        <Select.Item value="movistar">13/11/2026 · Movistar Arena · Buenos Aires</Select.Item>
        <Select.Item value="luna">15/11/2026 · Luna Park</Select.Item>
      </Select.Content>
    </Select>
  ),
};

export const Bare: Story = {
  name: "Variant · Bare (inline)",
  parameters: {
    docs: {
      source: {
        code: `import { Select } from "@obel-arg/malbec-ui";

<p className="flex items-center gap-2 text-sm">
  Moneda
  <Select defaultValue="ars">
    <Select.Trigger variant="bare" aria-label="Moneda" className="w-auto">
      <Select.Value />
    </Select.Trigger>
    <Select.Content>
      <Select.Item value="ars">ARS</Select.Item>
      <Select.Item value="usd">USD</Select.Item>
    </Select.Content>
  </Select>
</p>`,
      },
    },
  },
  render: () => (
    <p className="malbec-font-sans ui:flex ui:items-center ui:gap-2 ui:text-sm ui:text-text-default">
      Moneda
      <Select defaultValue="ars">
        <Select.Trigger variant="bare" aria-label="Moneda" className="ui:w-auto">
          <Select.Value />
        </Select.Trigger>
        <Select.Content>
          <Select.Item value="ars">ARS</Select.Item>
          <Select.Item value="usd">USD</Select.Item>
        </Select.Content>
      </Select>
    </p>
  ),
};

export const Ghost: Story = {
  name: "Variant · Ghost (inline filter)",
  parameters: {
    docs: {
      source: {
        code: `import { Select } from "@obel-arg/malbec-ui";

<div className="flex items-center gap-1">
  <Select defaultValue="acme">
    <Select.Trigger variant="ghost" aria-label="Tenant">
      <span className="text-malbec-muted-text">Tenant</span>
      <span className="font-medium">
        <Select.Value />
      </span>
    </Select.Trigger>
    <Select.Content align="end" className="w-auto min-w-48 max-w-none">
      <Select.Item value="acme">Acme Records</Select.Item>
      <Select.Item value="sur">Sur Música</Select.Item>
    </Select.Content>
  </Select>
</div>`,
      },
    },
  },
  render: () => (
    <div className="malbec-font-sans ui:flex ui:items-center ui:gap-1">
      <Select defaultValue="acme">
        <Select.Trigger variant="ghost" aria-label="Tenant">
          <span className="ui:text-malbec-muted-text">Tenant</span>
          <span className="ui:font-medium">
            <Select.Value />
          </span>
        </Select.Trigger>
        <Select.Content align="end" className="ui:w-auto ui:min-w-48 ui:max-w-none">
          <Select.Item value="acme">Acme Records</Select.Item>
          <Select.Item value="sur">Sur Música</Select.Item>
        </Select.Content>
      </Select>
      <Select defaultValue="30">
        <Select.Trigger variant="ghost" aria-label="Período">
          <span className="ui:text-malbec-muted-text">Período</span>
          <span className="ui:font-medium">
            <Select.Value />
          </span>
        </Select.Trigger>
        <Select.Content align="end" className="ui:w-auto ui:min-w-48 ui:max-w-none">
          <Select.Item value="7">Últimos 7 días</Select.Item>
          <Select.Item value="30">Últimos 30 días</Select.Item>
          <Select.Item value="90">Últimos 90 días</Select.Item>
        </Select.Content>
      </Select>
    </div>
  ),
};
