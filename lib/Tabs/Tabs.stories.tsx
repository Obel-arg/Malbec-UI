import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";
import { Tabs, type TabsProps } from "./Tabs";
import { tabsListVariants, tabsTriggerVariants } from "./tabs-variants";

/**
 * Layered tab panels with a segmented control. Compose with `Tabs.List`, `Tabs.Trigger`,
 * and `Tabs.Content`. See [shadcn Tabs](https://ui.shadcn.com/docs/components/radix/tabs)
 * for behavior and accessibility.
 *
 * ```tsx
 * <Tabs value={value} onValueChange={setValue}>
 *   <Tabs.List>
 *     <Tabs.Trigger value="a">A</Tabs.Trigger>
 *   </Tabs.List>
 *   <Tabs.Content value="a">…</Tabs.Content>
 * </Tabs>
 * ```
 */
const meta = {
  title: "Components/Tabs",
  component: Tabs,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<TabsProps>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: function PlaygroundRender(args) {
    const [value, setValue] = React.useState("account");

    return (
      <Tabs {...args} value={value} onValueChange={setValue}>
        <Tabs.List>
          <Tabs.Trigger value="account">Account</Tabs.Trigger>
          <Tabs.Trigger value="password">Password</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="account">
          Account settings and profile details.
        </Tabs.Content>
        <Tabs.Content value="password">
          Change your password and security options.
        </Tabs.Content>
      </Tabs>
    );
  },
};

export const ThreeTabs: Story = {
  name: "Composition · Three triggers",
  parameters: {
    docs: {
      source: {
        code: `import { Tabs } from "@obel-arg/malbec-ui";

function Example() {
  return (
    <Tabs defaultValue="account">
      <Tabs.List>
        <Tabs.Trigger value="account">Account</Tabs.Trigger>
        <Tabs.Trigger value="password">Password</Tabs.Trigger>
        <Tabs.Trigger value="settings">Settings</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="account">Account panel.</Tabs.Content>
      <Tabs.Content value="password">Password panel.</Tabs.Content>
      <Tabs.Content value="settings">Settings panel.</Tabs.Content>
    </Tabs>
  );
}`,
      },
    },
  },
  render: () => (
    <Tabs defaultValue="account">
      <Tabs.List>
        <Tabs.Trigger value="account">Account</Tabs.Trigger>
        <Tabs.Trigger value="password">Password</Tabs.Trigger>
        <Tabs.Trigger value="settings">Settings</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="account">Account panel.</Tabs.Content>
      <Tabs.Content value="password">Password panel.</Tabs.Content>
      <Tabs.Content value="settings">Settings panel.</Tabs.Content>
    </Tabs>
  ),
};

export const States: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { Tabs } from "@obel-arg/malbec-ui";

<Tabs defaultValue="account">
  <Tabs.List>
    <Tabs.Trigger value="account">Account</Tabs.Trigger>
    <Tabs.Trigger value="password" disabled>
      Password
    </Tabs.Trigger>
  </Tabs.List>
  <Tabs.Content value="account">Account panel.</Tabs.Content>
  <Tabs.Content value="password">Password panel.</Tabs.Content>
</Tabs>

<Tabs defaultValue="projects" variant="underline" className="w-[520px]">
  <Tabs.List>
    <Tabs.Trigger value="projects">Projects</Tabs.Trigger>
    <Tabs.Trigger value="members" disabled>
      Members
    </Tabs.Trigger>
    <Tabs.Trigger value="settings">Settings</Tabs.Trigger>
  </Tabs.List>
  <Tabs.Content value="projects">Projects content.</Tabs.Content>
  <Tabs.Content value="members">Members content.</Tabs.Content>
  <Tabs.Content value="settings">Settings content.</Tabs.Content>
</Tabs>`,
      },
    },
  },
  render: () => (
    <div className="ui:flex ui:flex-col ui:gap-8">
      <Tabs defaultValue="account">
        <Tabs.List>
          <Tabs.Trigger value="account">Account</Tabs.Trigger>
          <Tabs.Trigger value="password" disabled>
            Password
          </Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="account">Account panel.</Tabs.Content>
        <Tabs.Content value="password">Password panel.</Tabs.Content>
      </Tabs>
      <Tabs defaultValue="projects" variant="underline" className="ui:w-[520px]">
        <Tabs.List>
          <Tabs.Trigger value="projects">Projects</Tabs.Trigger>
          <Tabs.Trigger value="members" disabled>
            Members
          </Tabs.Trigger>
          <Tabs.Trigger value="settings">Settings</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="projects">Projects content.</Tabs.Content>
        <Tabs.Content value="members">Members content.</Tabs.Content>
        <Tabs.Content value="settings">Settings content.</Tabs.Content>
      </Tabs>
    </div>
  ),
};

export const UnderlineNavigation: Story = {
  name: "Variant · Underline navigation",
  parameters: {
    docs: {
      source: {
        code: `import { Tabs } from "@obel-arg/malbec-ui";

function Example() {
  return (
    <Tabs defaultValue="overview" variant="underline" className="w-[520px]">
      <Tabs.List>
        <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
        <Tabs.Trigger value="activity">Activity</Tabs.Trigger>
        <Tabs.Trigger value="integrations">Integrations</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="overview">Overview content.</Tabs.Content>
      <Tabs.Content value="activity">Activity content.</Tabs.Content>
      <Tabs.Content value="integrations">Integrations content.</Tabs.Content>
    </Tabs>
  );
}`,
      },
    },
  },
  render: () => (
    <Tabs defaultValue="overview" variant="underline" className="ui:w-[520px]">
      <Tabs.List>
        <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
        <Tabs.Trigger value="activity">Activity</Tabs.Trigger>
        <Tabs.Trigger value="integrations">Integrations</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="overview">Overview content.</Tabs.Content>
      <Tabs.Content value="activity">Activity content.</Tabs.Content>
      <Tabs.Content value="integrations">Integrations content.</Tabs.Content>
    </Tabs>
  ),
};

export const Opacity: Story = {
  name: "Opacity (screen tabs)",
  parameters: {
    docs: {
      source: {
        code: `import { Tabs } from "@obel-arg/malbec-ui";

<Tabs variant="opacity" defaultValue="resumen">
  <Tabs.List>
    <Tabs.Trigger value="resumen">Resumen</Tabs.Trigger>
    <Tabs.Trigger value="gastos">Gastos</Tabs.Trigger>
    <Tabs.Trigger value="ingresos">Ingresos</Tabs.Trigger>
  </Tabs.List>
  <Tabs.Content value="resumen">…</Tabs.Content>
</Tabs>`,
      },
    },
  },
  render: () => (
    <Tabs variant="opacity" defaultValue="resumen">
      <Tabs.List>
        <Tabs.Trigger value="resumen">Resumen</Tabs.Trigger>
        <Tabs.Trigger value="gastos">Gastos</Tabs.Trigger>
        <Tabs.Trigger value="ingresos">Ingresos</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="resumen">Resumen del show</Tabs.Content>
      <Tabs.Content value="gastos">Gastos del show</Tabs.Content>
      <Tabs.Content value="ingresos">Ingresos del show</Tabs.Content>
    </Tabs>
  ),
};

const NAV_LINKS = [
  { href: "#datos", label: "Datos" },
  { href: "#clientes", label: "Clientes" },
  { href: "#usuarios", label: "Usuarios" },
];

/**
 * Sub-route navigation that looks like tabs: plain links, no `Tabs` root and no panels (the content
 * is the page of each sub-route). `link: true` paints the tab with `aria-current="page"` active.
 * Works from a Server Component: the helpers are plain class functions.
 */
export const NavLinks: Story = {
  name: "Nav links styled as tabs",
  parameters: {
    docs: {
      source: {
        code: `import Link from "next/link";
import { tabsListVariants, tabsTriggerVariants } from "@obel-arg/malbec-ui";

<nav className={tabsListVariants({ variant: "opacity" })}>
  {links.map((link) => (
    <Link
      key={link.href}
      href={link.href}
      aria-current={link.href === pathname ? "page" : undefined}
      className={tabsTriggerVariants({ variant: "opacity", link: true })}
    >
      {link.label}
    </Link>
  ))}
</nav>`,
      },
    },
  },
  render: () => (
    <nav className={tabsListVariants({ variant: "opacity" })}>
      {NAV_LINKS.map((link, index) => (
        <a
          key={link.href}
          href={link.href}
          aria-current={index === 0 ? "page" : undefined}
          className={tabsTriggerVariants({ variant: "opacity", link: true })}
        >
          {link.label}
        </a>
      ))}
    </nav>
  ),
};
