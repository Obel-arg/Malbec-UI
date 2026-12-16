import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DotSpiral } from "../DotSpiral/DotSpiral";
import { LiveIndicator } from "../LiveIndicator/LiveIndicator";
import { Meter } from "../Meter/Meter";
import { SlotNumber } from "../SlotNumber/SlotNumber";
import { RollingDigits } from "../SlotNumber/RollingDigits";
import { Tile } from "../Tile/Tile";
import { GlowBackdrop } from "../GlowBackdrop/GlowBackdrop";

const classesOf = (el: Element) => (el.getAttribute("class") ?? "").split(/\s+/);

describe("Salidas a la venta pieces (UI-15)", () => {
  it("DotSpiral is a decorative square canvas whose ink follows the tone", () => {
    const { container, rerender } = render(<DotSpiral total={45000} value={12000} className="ui:size-64" />);
    const canvas = container.querySelector('[data-slot="dot-spiral"]')!;
    expect(canvas.tagName).toBe("CANVAS");
    expect(canvas.getAttribute("aria-hidden")).toBe("true");
    expect(classesOf(canvas)).toEqual(expect.arrayContaining(["ui:aspect-square", "ui:text-malbec-icon", "ui:size-64"]));
    rerender(<DotSpiral total={45000} value={12000} tone="dark" />);
    expect(classesOf(container.querySelector("canvas")!)).toContain("ui:text-malbec-on-dark");
  });

  it("SlotNumber and RollingDigits keep the number readable as one text", () => {
    const slot = render(<SlotNumber text="12.480" />).container;
    expect(slot.querySelector(".ui\\:sr-only")!.textContent).toBe("12.480");
    const { container } = render(<RollingDigits text="07" />);
    expect(container.textContent).toBe("07");
  });

  it("LiveIndicator is the brand-coloured grape, hidden from screen readers", () => {
    const { container } = render(<LiveIndicator />);
    const el = container.querySelector('[data-slot="live-indicator"]')!;
    expect(el.getAttribute("aria-hidden")).toBe("true");
    expect(classesOf(el)).toContain("ui:text-primary");
    expect(container.querySelector("svg")!.getAttribute("height")).toBe("12");
  });

  it("Meter draws nothing without data and turns green from 90 %", () => {
    const { container, rerender } = render(<Meter value={null} />);
    expect(container.innerHTML).toBe("");
    rerender(<Meter value={72.4} />);
    expect(screen.getByRole("meter").getAttribute("aria-valuenow")).toBe("72");
    expect(screen.getByText("72%")).toBeTruthy();
    expect(classesOf(screen.getByRole("meter").firstElementChild!)).toContain("ui:bg-malbec-icon");
    rerender(<Meter value={93} />);
    expect(classesOf(screen.getByRole("meter").firstElementChild!)).toContain("ui:bg-(--color-malbec-badge-green-text)");
  });

  it("Tile puts the figure first and keeps long figures at full size", () => {
    const { container, rerender } = render(<Tile value="12.480" label="Vendidas" sub="a las 21:04" />);
    const tile = container.querySelector('[data-slot="tile"]')!;
    expect(tile.firstElementChild!.textContent).toBe("12.480");
    expect(classesOf(tile.firstElementChild!)).toContain("ui:text-[15px]");
    expect(classesOf(tile)).toEqual(expect.arrayContaining(["ui:rounded-[14px]", "ui:bg-malbec-tile"]));
    rerender(<Tile value="$ 1.234.567.890" label="Recaudación" />);
    const long = classesOf(container.querySelector('[data-slot="tile"]')!.firstElementChild!);
    expect(long).toEqual(expect.arrayContaining(["ui:text-[15px]", "ui:whitespace-nowrap"]));
    expect(long).not.toContain("ui:text-[13px]");
  });

  it("GlowBackdrop sits behind the content and takes an explicit fill", () => {
    const { container } = render(<GlowBackdrop fill={0.4} />);
    const el = container.querySelector<HTMLElement>('[data-slot="glow-backdrop"]')!;
    expect(classesOf(el)).toEqual(expect.arrayContaining(["ui:absolute", "ui:-z-10", "ui:pointer-events-none"]));
    expect(el.style.getPropertyValue("--fill")).toBe("0.4");
  });
});
