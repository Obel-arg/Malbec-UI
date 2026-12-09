import type { Meta, StoryObj } from "@storybook/react-vite";
import { HoverCard } from "./HoverCard";

/**
 * A popover that opens on hover or focus and stays open while the pointer is on the trigger or the
 * card. Unlike `Tooltip`, it admits links and other interactive content. A click (or Enter / Space)
 * pins it open and moves focus inside. Same surface as `Popover`.
 *
 * ```tsx
 * <HoverCard>
 *   <HoverCard.Trigger>3 personas</HoverCard.Trigger>
 *   <HoverCard.Content>…links…</HoverCard.Content>
 * </HoverCard>
 * ```
 */
const meta = {
  title: "Components/HoverCard",
  component: HoverCard,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof HoverCard>;

export default meta;

type Story = StoryObj<typeof meta>;

const people = [
  { id: "ana", name: "Ana Pérez", actions: 128 },
  { id: "bruno", name: "Bruno Díaz", actions: 64 },
  { id: "carla", name: "Carla Gómez", actions: 12 },
];

export const PeopleList: Story = {
  name: "People with links",
  render: () => (
    <HoverCard>
      <HoverCard.Trigger className="ui:rounded-[8px] ui:px-1.5 ui:py-0.5 ui:text-[13px] ui:text-malbec-icon ui:hover:bg-background-200 ui:data-[state=open]:bg-background-200">
        3 de 12 personas
      </HoverCard.Trigger>
      <HoverCard.Content align="start" className="ui:w-auto ui:min-w-[280px] ui:p-2">
        <ul className="ui:flex ui:flex-col">
          {people.map((person) => (
            <li key={person.id}>
              <a
                href={`#${person.id}`}
                className="ui:flex ui:h-9 ui:items-center ui:justify-between ui:gap-4 ui:rounded-[8px] ui:px-2.5 ui:text-[13px] ui:text-malbec-ink ui:hover:bg-background-200"
              >
                {person.name}
                <span className="ui:tabular-nums ui:text-malbec-muted-text">{person.actions}</span>
              </a>
            </li>
          ))}
        </ul>
      </HoverCard.Content>
    </HoverCard>
  ),
  parameters: {
    docs: {
      source: {
        code: `import { HoverCard } from "@obel-arg/malbec-ui";
import Link from "next/link";

<HoverCard>
  <HoverCard.Trigger className="rounded-[8px] px-1.5 py-0.5 text-[13px] hover:bg-background-200 data-[state=open]:bg-background-200">
    3 de 12 personas
  </HoverCard.Trigger>
  <HoverCard.Content align="start" className="w-auto min-w-[280px] p-2">
    <ul>
      {people.map((person) => (
        <li key={person.id}>
          <Link href={\`/people/\${person.id}\`} className="flex h-9 items-center justify-between px-2.5 text-[13px]">
            {person.name}
            <span className="tabular-nums text-malbec-muted-text">{person.actions}</span>
          </Link>
        </li>
      ))}
    </ul>
  </HoverCard.Content>
</HoverCard>`,
      },
    },
  },
};

export const Delays: Story = {
  name: "Custom delays",
  render: () => (
    <HoverCard openDelay={300} closeDelay={300}>
      <HoverCard.Trigger className="ui:text-[13px] ui:text-malbec-icon ui:underline">Ver detalle</HoverCard.Trigger>
      <HoverCard.Content>
        <p className="ui:text-[13px] ui:text-malbec-ink">
          Opens 300 ms after the pointer arrives and waits 300 ms before closing.{" "}
          <a href="#detail" className="ui:underline">Abrir la ficha</a>
        </p>
      </HoverCard.Content>
    </HoverCard>
  ),
  parameters: {
    docs: {
      source: {
        code: `<HoverCard openDelay={300} closeDelay={300}>
  <HoverCard.Trigger>Ver detalle</HoverCard.Trigger>
  <HoverCard.Content>
    <p>… <a href="/detail">Abrir la ficha</a></p>
  </HoverCard.Content>
</HoverCard>`,
      },
    },
  },
};
