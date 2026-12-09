import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { beforeAll, describe, expect, it } from "vitest";
import { MalbecLabelsProvider } from "../i18n/MalbecLabelsProvider";
import { Combobox, type ComboboxProps } from "./Combobox";

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

// Items keyed by an id, shown by name: what an app gets from its API.
type Client = { id: string; name: string };
const clients: Client[] = [
  { id: "c-7f3a", name: "Fénix Entertainment" },
  { id: "c-91bd", name: "DF Entertainment" },
];
const byId = (item: unknown) => (item as Client).id;
const byName = (item: unknown) => (item as Client).name;

function Clients(props: Partial<ComboboxProps>) {
  return (
    <MalbecLabelsProvider locale="es">
      <Combobox items={clients} itemToStringValue={byId} itemToStringLabel={byName} {...props}>
        <Combobox.Input aria-label="Cliente" />
        <Combobox.Content>
          <Combobox.List>{(item) => <Combobox.Item value={item}>{byName(item)}</Combobox.Item>}</Combobox.List>
          <Combobox.Empty>Sin resultados</Combobox.Empty>
        </Combobox.Content>
      </Combobox>
    </MalbecLabelsProvider>
  );
}

const input = () => screen.getByRole("combobox", { name: "Cliente" }) as HTMLInputElement;
const type = (text: string) => fireEvent.change(input(), { target: { value: text } });

describe("Combobox filterBy", () => {
  it("filterBy='label' matches the visible label when itemToStringValue is an id", () => {
    render(<Clients filterBy="label" />);
    type("fénix");
    expect(screen.getByRole("option", { name: "Fénix Entertainment" })).toBeTruthy();
    expect(screen.queryByRole("option", { name: "DF Entertainment" })).toBeNull();
  });

  it("keeps matching on itemToStringValue by default", () => {
    render(<Clients />);
    type("fénix");
    expect(screen.queryByRole("option")).toBeNull();
    type("c-91");
    expect(screen.getByRole("option", { name: "DF Entertainment" })).toBeTruthy();
  });

  it("a custom filter still wins over filterBy", () => {
    render(<Clients filterBy="label" filter={(item, q) => byId(item).includes(q)} />);
    type("c-7f");
    expect(screen.getByRole("option", { name: "Fénix Entertainment" })).toBeTruthy();
  });
});

function ControlledClients() {
  const [value, setValue] = useState<Client | null>(null);
  return (
    <>
      <Clients filterBy="label" value={value} onValueChange={(next) => setValue(next as Client | null)} />
      <button type="button" onClick={() => setValue(null)}>
        Limpiar
      </button>
      <span data-testid="selected">{value?.id ?? "none"}</span>
    </>
  );
}

describe("Combobox controlled value", () => {
  it("setting value to null from outside empties the text of the old selection", () => {
    render(<ControlledClients />);
    type("df");
    fireEvent.keyDown(input(), { key: "Enter" });
    expect(screen.getByTestId("selected").textContent).toBe("c-91bd");
    expect(input().value).toBe("DF Entertainment");

    act(() => {
      fireEvent.click(screen.getByRole("button", { name: "Limpiar" }));
    });
    expect(screen.getByTestId("selected").textContent).toBe("none");
    expect(input().value).toBe("");
    fireEvent.focus(input());
    expect(input().value).toBe("");
    expect(screen.getAllByRole("option")).toHaveLength(2);
  });

  it("typing over a selection keeps the typed text when the parent passes the null back", () => {
    render(<ControlledClients />);
    type("df");
    fireEvent.keyDown(input(), { key: "Enter" });
    fireEvent.focus(input());
    type("DF Ent");
    expect(screen.getByTestId("selected").textContent).toBe("none");
    expect(input().value).toBe("DF Ent");
  });

  it("an uncontrolled combobox keeps the typed text it had", () => {
    render(<Clients filterBy="label" />);
    type("df");
    fireEvent.keyDown(input(), { key: "Enter" });
    fireEvent.focus(input());
    expect(input().value).toBe("DF Entertainment");
  });
});
