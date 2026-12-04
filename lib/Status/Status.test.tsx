import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MalbecLabelsProvider } from "../i18n/MalbecLabelsProvider";
import { FactList } from "./FactList";
import { StatusHistory } from "./StatusHistory";
import { StatusIndicator } from "./StatusIndicator";

describe("StatusIndicator", () => {
  it("never shows state by colour alone: icon plus a configurable label", () => {
    render(
      <MalbecLabelsProvider locale="es">
        <StatusIndicator state="down" />
      </MalbecLabelsProvider>,
    );
    const el = screen.getByText("Caído");
    expect(el.closest("[data-state]")?.getAttribute("data-state")).toBe("down");
    expect(el.closest("[data-state]")?.querySelector("svg")).toBeTruthy();
  });

  it("takes the colour from the status tokens, not a hex", () => {
    render(<StatusIndicator state="ok" label="Operational" />);
    const cls = screen.getByText("Operational").closest("[data-state]")?.className ?? "";
    expect(cls).toContain("ui:text-malbec-status-ok");
    expect(cls).not.toMatch(/#[0-9a-f]{3,6}/i);
  });
});

describe("StatusHistory", () => {
  const points = [
    { key: "1", state: "ok" as const, label: "10:00 · 100 %" },
    { key: "2", state: "warn" as const, label: "11:00 · 98,1 %" },
    { key: "3", state: "unknown" as const },
  ];

  it("draws one cell per period, oldest first, with the period in its title", () => {
    render(<StatusHistory points={points} aria-label="Disponibilidad" startLabel="hace 3 h" endLabel="ahora" />);
    const strip = screen.getByRole("img", { name: "Disponibilidad" });
    const cells = [...strip.children];
    expect(cells.map((c) => c.getAttribute("data-state"))).toEqual(["ok", "warn", "unknown"]);
    expect(cells[1].getAttribute("title")).toBe("11:00 · 98,1 %");
    expect(screen.getByText("hace 3 h")).toBeTruthy();
    expect(screen.getByText("ahora")).toBeTruthy();
  });
});

describe("FactList", () => {
  it("renders label/value pairs as a description list", () => {
    const { container } = render(<FactList items={[{ label: "Latencia", value: "120 ms" }]} />);
    expect(container.querySelector("dl dt")?.textContent).toBe("Latencia");
    expect(container.querySelector("dl dd")?.textContent).toBe("120 ms");
  });

  it("renders nothing without items", () => {
    const { container } = render(<FactList items={[]} />);
    expect(container.firstChild).toBeNull();
  });
});
