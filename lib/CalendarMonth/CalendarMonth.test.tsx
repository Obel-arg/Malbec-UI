import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CalendarMonth, type CalendarMonthEvent } from "./CalendarMonth";

const month = new Date(2026, 11, 1);
const day = new Date(2026, 11, 10);

// Live's order is show → sale → announcement, which is neither by time nor by title.
const kindRank = { show: 0, sale: 1, announcement: 2 } as const;
type Kind = keyof typeof kindRank;

function ev(title: string, kind: Kind, extra: Partial<CalendarMonthEvent> = {}): CalendarMonthEvent {
  return {
    id: title,
    date: day,
    title,
    color: "blue",
    attributes: { "data-kind": kind },
    ...extra,
  };
}

const byKind = (a: CalendarMonthEvent, b: CalendarMonthEvent) =>
  kindRank[a.attributes?.["data-kind"] as Kind] - kindRank[b.attributes?.["data-kind"] as Kind];

/** Titles of the pills drawn in the day cell, top to bottom (popover excluded). */
function cellTitles(): string[] {
  const cell = screen.getByRole("gridcell", { name: /December 10th, 2026/ });
  return Array.from(cell.querySelectorAll('[data-slot="calendar-month-event"]')).map(
    (el) => el.textContent ?? "",
  );
}

const events = [
  ev("Anuncio", "announcement", { time: "09:00" }),
  ev("Preventa", "sale", { time: "10:00" }),
  ev("Maná", "show"),
];

describe("CalendarMonth event order", () => {
  it("keeps sorting by time and then title by default", () => {
    render(<CalendarMonth month={month} today={null} events={events} />);
    expect(cellTitles()).toEqual(["Maná", "09:00Anuncio", "10:00Preventa"]);
  });

  it("orders each day with the consumer's comparator", () => {
    render(<CalendarMonth month={month} today={null} events={events} compareEvents={byKind} />);
    expect(cellTitles()).toEqual(["Maná", "10:00Preventa", "09:00Anuncio"]);
  });

  it("keeps the order the events arrive in when compareEvents is false", () => {
    render(<CalendarMonth month={month} today={null} events={events} compareEvents={false} />);
    expect(cellTitles()).toEqual(["09:00Anuncio", "10:00Preventa", "Maná"]);
  });

  it("orders the shows inside a tour with the same comparator", () => {
    const tour: CalendarMonthEvent = {
      id: "tour",
      date: new Date(2026, 11, 8),
      endDate: new Date(2026, 11, 12),
      title: "Gira",
      color: "violet",
    };
    render(
      <CalendarMonth
        month={month}
        today={null}
        compareEvents={byKind}
        events={[tour, ...events.map((e) => ({ ...e, parentId: "tour" }))]}
      />,
    );
    const chips = Array.from(
      document.querySelectorAll('[data-slot="calendar-month-span-overlay"] [data-slot="calendar-month-event"]'),
    ).map((el) => el.textContent);
    expect(chips).toEqual(["Maná", "10:00Preventa", "09:00Anuncio"]);
  });
});

describe("CalendarMonth per-event attributes and icon", () => {
  const many = [
    ev("Maná", "show", { icon: <svg data-testid="icon-Maná" /> }),
    ev("Preventa", "sale"),
    ev("Venta", "sale"),
    ev("Anuncio", "announcement", { icon: <svg data-testid="icon-Anuncio" /> }),
  ];

  it("puts the event's data attributes and icon on its pill in the cell", () => {
    render(<CalendarMonth month={month} today={null} events={many} compareEvents={false} />);
    const pill = screen.getByText("Maná").closest('[data-slot="calendar-month-event"]')!;
    expect(pill.getAttribute("data-kind")).toBe("show");
    expect(within(pill as HTMLElement).getByTestId("icon-Maná")).toBeTruthy();
  });

  it("does the same in the +N popover, which also takes popoverClassName and onSelectEvent", () => {
    const onSelectEvent = vi.fn();
    render(
      <CalendarMonth
        month={month}
        today={null}
        events={many}
        compareEvents={false}
        popoverClassName="business-calendar-month"
        onSelectEvent={onSelectEvent}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /1/ }));

    const pill = screen.getByText("Anuncio").closest('[data-slot="calendar-month-event"]') as HTMLElement;
    expect(pill.getAttribute("data-kind")).toBe("announcement");
    expect(within(pill).getByTestId("icon-Anuncio")).toBeTruthy();
    expect(pill.closest(".business-calendar-month")).not.toBeNull();

    fireEvent.click(pill);
    expect(onSelectEvent).toHaveBeenCalledWith(many[3]);
  });

  it("puts the attributes on a tour header too", () => {
    render(
      <CalendarMonth
        month={month}
        today={null}
        events={[
          {
            id: "tour",
            date: new Date(2026, 11, 8),
            endDate: new Date(2026, 11, 12),
            title: "Gira",
            color: "violet",
            attributes: { "data-kind": "tour" },
          },
        ]}
      />,
    );
    const header = screen.getByText("Gira").closest('[data-slot="calendar-month-span"]')!;
    expect(header.getAttribute("data-kind")).toBe("tour");
  });
});
