import { render, screen } from "@testing-library/react";
import { enUS, es } from "date-fns/locale";
import { describe, expect, it } from "vitest";
import { DatePicker, type DatePickerProps } from "./DatePicker";

const date = new Date(2026, 8, 9);
const range = { from: new Date(2026, 10, 30), to: new Date(2026, 11, 30) };

function triggerText(props: DatePickerProps, children?: string) {
  render(
    <DatePicker {...props}>
      <DatePicker.Trigger>{children}</DatePicker.Trigger>
    </DatePicker>,
  );
  return screen.getByRole("button").textContent;
}

describe("DatePicker.Trigger date format", () => {
  it.each([
    ["es", es],
    ["a regional es-*", { ...es, code: "es-AR" }],
  ])("writes a single date day first with %s", (_, locale) => {
    expect(triggerText({ locale, date })).toBe("09/09/2026");
  });

  it("writes both ends of a range day first in Spanish", () => {
    expect(triggerText({ locale: es, mode: "range", range })).toBe("30/11/2026 - 30/12/2026");
  });

  it.each([
    ["enUS", enUS],
    ["no locale", undefined],
  ])("keeps the English format with %s", (_, locale) => {
    expect(triggerText({ locale, date })).toBe("Sep 09, 2026");
  });

  it("keeps the English format in a range", () => {
    expect(triggerText({ mode: "range", range })).toBe("Nov 30, 2026 - Dec 30, 2026");
  });

  it("lets children replace the date", () => {
    expect(triggerText({ locale: es, date }, "Elegir día")).toBe("Elegir día");
  });
});
