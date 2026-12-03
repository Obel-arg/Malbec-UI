"use client";

import * as React from "react";
import {
  addDays,
  addMonths,
  differenceInCalendarDays,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  getMonth,
  getYear,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import type { Locale } from "date-fns";
import { enUS } from "date-fns/locale";
import { cn } from "../utils/cn";
import { withAlpha } from "../utils/with-alpha";
import { useMalbecLabels } from "../i18n/MalbecLabelsProvider";
import { Badge } from "../Badge/Badge";
import type { BadgeVariant } from "../Badge/badge-variants";
import { Popover } from "../Popover/Popover";
import { Select } from "../Select/Select";
import {
  calendarMonthDayCellVariants,
  calendarMonthDayNumberRowVariants,
  calendarMonthDayNumberTextVariants,
  calendarMonthEventsStackVariants,
  calendarMonthGroupChildVariants,
  calendarMonthGroupContainerVariants,
  calendarMonthHeaderCellVariants,
  calendarMonthHeaderRowVariants,
  calendarMonthRootVariants,
  calendarMonthSpanBarVariants,
  calendarMonthSpanOverlayVariants,
  calendarMonthTodayIndicatorVariants,
  calendarMonthWeekRowVariants,
} from "./calendar-month-variants";
import {
  clipDayRangeToRow,
  isMultiDayOrAllDay,
  layoutCalendarGroups,
} from "./calendar-span-layout";
import { Button } from "../Button/Button";
import { ChevronLeft, ChevronRight } from "lucide-react";

export type CalendarMonthEventColor =
  | "yellow"
  | "orange"
  | "blue"
  | "violet"
  | "emerald"
  | "sage"
  | "red";

/**
 * Container background: a very faint accent wash over the cell fill — kept
 * lighter than any show chip so the child chips stay legible on top of it.
 */
function groupContainerBg(color: CalendarMonthEventColor): string {
  return withAlpha(EVENT_PILL_DOT_COLOR[color], 0.08);
}
/** Container border matches the tour header chip's fill (the `Badge` tint). */
function groupContainerBorder(color: CalendarMonthEventColor): string {
  return EVENT_CHIP_BG_COLOR[color];
}

/**
 * Inline treatment for an unconfirmed (tentative) chip: no fill, dashed accent
 * outline. Text color is left to the `Badge` variant so it stays legible.
 */
function unconfirmedChipStyle(
  color: CalendarMonthEventColor,
): React.CSSProperties {
  return {
    backgroundColor: "transparent",
    borderColor: withAlpha(EVENT_PILL_DOT_COLOR[color], 0.6),
    borderStyle: "dashed",
    borderWidth: 1.5,
  };
}

/**
 * Header/pill fill per color (same values as the `malbec-badge-*` tokens). Hex on purpose:
 * `withAlpha` derives the translucent fills from them (CSS colour mixing is off limits, see CLAUDE.md).
 */
const EVENT_CHIP_BG_COLOR: Record<CalendarMonthEventColor, string> = {
  yellow: "#efeed4",
  orange: "#efe3d4",
  blue: "#dce6ec",
  violet: "#e5dcec",
  emerald: "#d0dfd0",
  sage: "#b4c5b5",
  red: "#dfd0d0",
};

/** Accent dots for event pills (matches `--malbec-badge-accent` on `Badge` variants). */
const EVENT_PILL_DOT_COLOR: Record<CalendarMonthEventColor, string> = {
  yellow: "#8a862f",
  orange: "#8a642f",
  blue: "#2f628a",
  violet: "#352a60",
  emerald: "#2a602c",
  sage: "#025406",
  red: "#602a2a",
};

export interface CalendarMonthEvent {
  id?: string;
  date: Date;
  /**
   * Inclusive last day for multi-day events. When set and after `date`, the
   * event renders as a horizontal bar spanning `date`…`endDate` (split at
   * week boundaries).
   */
  endDate?: Date;
  /**
   * All-day event. Rendered as a horizontal bar (no time). Implied `true`
   * when `endDate` is set after `date`.
   */
  allDay?: boolean;
  time?: string;
  title: string;
  color: CalendarMonthEventColor;
  /**
   * Links a timed show to its parent tour (a multi-day / all-day event whose
   * `id` equals this value). Child shows render stacked on top of their tour's
   * container instead of as standalone day pills. Ignored when no span event
   * with a matching `id` is present.
   */
  parentId?: string;
  /**
   * Confirmation state. Defaults to `true` (solid fill). When `false`, the
   * event renders as tentative — no fill, a dashed accent outline — and a tour
   * container gets a dashed border.
   */
  confirmed?: boolean;
  /**
   * Support days a show reserves before its performance date (travel in,
   * load-in). Rendered as a thin accent base line butted against the left of the
   * show chip, running through its vertical center, clipped to the parent tour's
   * visible span. Only meaningful for a timed child of a tour. Defaults to `0`.
   */
  daysBefore?: number;
  /**
   * Support days a show reserves after its performance date (rest, travel out).
   * Rendered as a base line off the right of the chip. See {@link daysBefore}.
   */
  daysAfter?: number;
  /**
   * Replaces the leading accent dot of the pill (for a show inside a tour, it
   * sits next to the rail). Sized to 12px when it is an `<svg>`.
   */
  icon?: React.ReactNode;
  /**
   * `data-*` attributes for the event's chip, applied wherever it is drawn: the
   * day cell, the tour stack, the tour header and the "+N" popover. Lets the
   * consumer style or target an event without depending on its position.
   */
  attributes?: CalendarMonthEventAttributes;
}

export type CalendarMonthEventAttributes = {
  [key: `data-${string}`]: string | number | boolean | undefined;
};

/**
 * Order of the events inside a day (and of the shows inside a tour, per day).
 * A comparator, or `false` to keep the order of the `events` array.
 */
export type CalendarMonthCompareEvents =
  | ((a: CalendarMonthEvent, b: CalendarMonthEvent) => number)
  | false;

function chunkArray<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    out.push(items.slice(i, i + size));
  }
  return out;
}

function dayKey(d: Date): string {
  return format(d, "yyyy-MM-dd");
}

const MONTH_DAY_VISIBLE_EVENT_LIMIT = 3;

/**
 * Geometry of the per-day events stack, used to align the absolutely-
 * positioned span-bar overlay with the timed-event pills below it.
 * Mirrors `calendar-month-variants.ts`: cell `p-2`, day number row `h-5`,
 * stack `gap-1`, pill height 22px.
 */
const MONTH_SPAN_BAR_HEIGHT_PX = 22;
const MONTH_SPAN_BAR_GAP_PX = 4;
const MONTH_SPAN_BAR_ROW_PX = MONTH_SPAN_BAR_HEIGHT_PX + MONTH_SPAN_BAR_GAP_PX;
/** Top of the first span lane inside a week row: cell pad (8) + day number (20) + gap (4). */
const MONTH_SPAN_BAR_TOP_OFFSET_PX = 8 + 20 + MONTH_SPAN_BAR_GAP_PX;
/** Visual indent of a span bar / container from the leftmost / rightmost cell edges. */
const MONTH_SPAN_BAR_INSET_PX = 4;
/** Cell horizontal padding — child show chips align to the timed-pill inset. */
const MONTH_CELL_PAD_PX = 8;
/** Max child rows a tour container shows per column before an overflow chip. */
const MONTH_GROUP_CHILD_ROW_CAP = 3;
/** Container top straddles the header bar's vertical middle. */
const MONTH_GROUP_CONTAINER_TOP_INSET_PX = 11;
/** Extra room below the last child row inside the container. */
const MONTH_GROUP_CONTAINER_BOTTOM_PAD_PX = 4;
/** Height of a show's padding base line (travel / rest support days). */
const MONTH_PAD_LINE_HEIGHT_PX = 6;
/** Padding base line opacity — dimmer than the show's solid accent rail. */
const MONTH_PAD_LINE_OPACITY = 0.55;

/** Horizontal `left`/`width` for a bar/container spanning `startIdx…endIdx`. */
function spanBox(
  startIdx: number,
  endIdx: number,
  continuesLeft: boolean,
  continuesRight: boolean,
  insetPx: number,
): { left: string; width: string } {
  const leftPct = (startIdx / 7) * 100;
  const widthPct = ((endIdx - startIdx + 1) / 7) * 100;
  const leftInset = continuesLeft ? 0 : insetPx;
  const rightInset = continuesRight ? 0 : insetPx;
  return {
    left: `calc(${leftPct}% + ${leftInset}px)`,
    width: `calc(${widthPct}% - ${leftInset + rightInset}px)`,
  };
}

/**
 * Horizontal `left`/`width` for a show's padding base line on one side. The bar
 * butts flush against the show chip (square inner corner) and insets + rounds at
 * the outer end, clipped to the tour's visible span `[spanStart, spanEnd]`. When
 * the run reaches a span edge that continues into an adjacent week, the outer
 * corner squares and drops its inset (mirrors the span-bar continuation). Returns
 * `null` when there are no padding days on that side within the span.
 */
function paddingLineBox(
  col: number,
  days: number | undefined,
  side: "before" | "after",
  spanStart: number,
  spanEnd: number,
  continuesLeft: boolean,
  continuesRight: boolean,
): { left: string; width: string; squareOuter: boolean } | null {
  const n = Math.floor(days ?? 0);
  if (n < 1) return null;

  if (side === "before") {
    const start = Math.max(spanStart, col - n);
    if (col - 1 < start) return null;
    const outerContinues = col - n < spanStart && continuesLeft;
    const outerInset = outerContinues ? 0 : MONTH_CELL_PAD_PX;
    const leftPct = (start / 7) * 100;
    const rightPct = (col / 7) * 100; // chip left edge sits at col/7 + CELL_PAD.
    return {
      left: `calc(${leftPct}% + ${outerInset}px)`,
      width: `calc(${rightPct - leftPct}% + ${MONTH_CELL_PAD_PX - outerInset}px)`,
      squareOuter: outerContinues,
    };
  }

  const end = Math.min(spanEnd, col + n);
  if (end < col + 1) return null;
  const outerContinues = col + n > spanEnd && continuesRight;
  const outerInset = outerContinues ? 0 : MONTH_CELL_PAD_PX;
  const leftPct = ((col + 1) / 7) * 100; // chip right edge sits at (col+1)/7 − CELL_PAD.
  const rightPct = ((end + 1) / 7) * 100;
  return {
    left: `calc(${leftPct}% - ${MONTH_CELL_PAD_PX}px)`,
    width: `calc(${rightPct - leftPct}% + ${MONTH_CELL_PAD_PX - outerInset}px)`,
    squareOuter: outerContinues,
  };
}

function compareCalendarMonthEvents(
  a: CalendarMonthEvent,
  b: CalendarMonthEvent,
): number {
  const ta = a.time ?? "";
  const tb = b.time ?? "";
  if (ta !== tb) return ta.localeCompare(tb);
  return a.title.localeCompare(b.title);
}

/** Sorts a copy of `list` (or returns it as is when `compare` is `false`). */
function sortCalendarMonthEvents(
  list: CalendarMonthEvent[],
  compare: CalendarMonthCompareEvents | undefined,
): CalendarMonthEvent[] {
  if (compare === false || list.length < 2) return list;
  return [...list].sort(compare ?? compareCalendarMonthEvents);
}

function eventInclusiveEnd(ev: CalendarMonthEvent): Date {
  return startOfDay(ev.endDate ?? ev.date);
}

function isSpanCalendarMonthEvent(ev: CalendarMonthEvent): boolean {
  return isMultiDayOrAllDay(ev.date, eventInclusiveEnd(ev), ev.allDay);
}

/** Stable fallback so `map.get(k) ?? …` does not allocate a new `[]` each render. */
const EMPTY_DAY_EVENTS: CalendarMonthEvent[] = [];

/** A tour (span) placed in a week, with its child shows bucketed by column. */
type CalendarWeekTourGroup = {
  event: CalendarMonthEvent;
  startIdx: number;
  endIdx: number;
  continuesLeft: boolean;
  continuesRight: boolean;
  lane: number;
  topRow: number;
  rowSpan: number;
  /** Visible child rows reserved below the header (after the overflow cap). */
  childRows: number;
  /** colIdx (0–6) → child shows on that day, sorted. */
  childrenByCol: Map<number, CalendarMonthEvent[]>;
};

type CalendarWeekLayout = {
  groups: CalendarWeekTourGroup[];
  /** Total pill rows the group stack reserves at the top of the week. */
  totalRows: number;
};

/**
 * Rows the tour stack occupies in a single column — only the groups that
 * actually cover that day. Standalone timed pills reserve this (not the whole
 * week's `totalRows`) so they sit directly below their column's tours instead
 * of below every lane in the week.
 */
function weekColumnReserveRows(
  layout: CalendarWeekLayout,
  col: number,
): number {
  let rows = 0;
  for (const g of layout.groups) {
    if (col >= g.startIdx && col <= g.endIdx) {
      rows = Math.max(rows, g.topRow + g.rowSpan);
    }
  }
  return rows;
}

type CalendarMonthContextValue = {
  month: Date;
  weekStartsOn: 0 | 1;
  today: Date | null;
  locale: Locale;
  weeks: Date[][];
  eventsByDayKey: Map<string, CalendarMonthEvent[]>;
  /** Tour-group layouts (span header + stacked child shows) per visible week. */
  weekLayouts: CalendarWeekLayout[];
  /** dayKey → containing week index in `weeks`. */
  weekIndexByDayKey: Map<string, number>;
  onSelectDay?: (day: Date) => void;
  onSelectEvent?: (event: CalendarMonthEvent) => void;
  onMonthChange?: (month: Date) => void;
  compareEvents?: CalendarMonthCompareEvents;
  popoverClassName?: string;
  yearSelectFrom: number;
  yearSelectTo: number;
};

const CalendarMonthContext =
  React.createContext<CalendarMonthContextValue | null>(null);

function useCalendarMonthContext(component: string): CalendarMonthContextValue {
  const ctx = React.useContext(CalendarMonthContext);
  if (!ctx) {
    throw new Error(
      `<${component}> must be rendered inside a <CalendarMonth> component.`,
    );
  }
  return ctx;
}

export type CalendarMonthProps = React.ComponentProps<"div"> & {
  /** Any date inside the month to render. */
  month: Date;
  events?: CalendarMonthEvent[];
  /** 0 = Sunday, 1 = Monday. Defaults to `1` (MON…SUN). */
  weekStartsOn?: 0 | 1;
  /**
   * Date highlighted as "today". Defaults to `new Date()`; pass `null` to
   * disable the indicator.
   */
  today?: Date | null;
  /** Weekday row labels. Defaults to English short names (MON, TUE, …). */
  locale?: Locale;
  onSelectDay?: (day: Date) => void;
  /**
   * Click handler for any event (timed pill or multi-day / all-day bar). When
   * present, events become focusable / clickable.
   */
  onSelectEvent?: (event: CalendarMonthEvent) => void;
  /**
   * When set, renders a toolbar with month and year `<Select>`s above the grid.
   * Receives `startOfMonth` for the chosen month.
   */
  onMonthChange?: (month: Date) => void;
  /** Inclusive year bounds for the year select. Defaults to visible year −50 … +25 (expanded to include the visible year). */
  yearSelectBounds?: { from: number; to: number };
  /**
   * Order of the events inside each day and of the shows inside a tour. Pass a
   * comparator, or `false` to keep the order of `events`. Defaults to time,
   * then title.
   */
  compareEvents?: CalendarMonthCompareEvents;
  /**
   * Class for the "+N" popover content. The popover renders in a portal, so a
   * class the calendar's styles target has to be passed here to reach it.
   */
  popoverClassName?: string;
};

function buildWeeks(month: Date, weekStartsOn: 0 | 1): Date[][] {
  const start = startOfWeek(startOfMonth(month), { weekStartsOn });
  const end = endOfWeek(endOfMonth(month), { weekStartsOn });
  const days = eachDayOfInterval({ start, end });
  return chunkArray(days, 7);
}

function resolveYearSelectBounds(
  visibleMonthStart: Date,
  bounds?: { from: number; to: number },
): { from: number; to: number } {
  const visYear = getYear(visibleMonthStart);
  let from = bounds?.from ?? visYear - 50;
  let to = bounds?.to ?? visYear + 25;
  if (from > to) {
    const t = from;
    from = to;
    to = t;
  }
  from = Math.min(from, visYear);
  to = Math.max(to, visYear);
  return { from, to };
}

/** Matches the `CalendarWeek` toolbar: `Button variant="outline" size="icon-sm"`. */
const calendarMonthToolbarSelectTriggerClassName = [
  "ui:h-8 ui:min-h-8 ui:gap-2 ui:rounded-[8px] ui:border ui:border-background-300 ui:bg-transparent",
  "ui:px-3 ui:py-[6px] ui:text-xs ui:font-medium ui:leading-4 ui:tracking-[-0.3px] ui:text-text-default ui:shadow-none",
  "ui:hover:bg-background-200 ui:active:bg-background-300",
  "ui:focus-visible:ring-2 ui:focus-visible:ring-focus ui:focus-visible:ring-offset-2 ui:focus-visible:ring-offset-background-100",
].join(" ");

const CalendarMonthToolbarImpl = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<"div">
>(function CalendarMonthToolbarImpl({ className, ...rest }, ref) {
  const labels = useMalbecLabels();
  const { month, locale, onMonthChange, yearSelectFrom, yearSelectTo } =
    useCalendarMonthContext("CalendarMonth.Toolbar");

  const y = getYear(month);
  const m = getMonth(month);

  const years = React.useMemo(() => {
    const out: number[] = [];
    for (let yr = yearSelectFrom; yr <= yearSelectTo; yr += 1) out.push(yr);
    return out;
  }, [yearSelectFrom, yearSelectTo]);

  const monthItems = React.useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        value: String(i),
        label: format(new Date(2024, i, 1), "LLLL", { locale }),
      })),
    [locale],
  );

  if (!onMonthChange) return null;

  const monthAnchor = startOfMonth(month);

  return (
    <div
      ref={ref}
      data-slot="calendar-month-toolbar"
      className={cn(
        "ui:grid ui:w-full ui:grid-cols-[auto_1fr_auto] ui:items-center ui:gap-3 ui:border-b ui:border-background-300 ui:bg-background-200 ui:px-3 ui:py-2",
        className,
      )}
      {...rest}
    >
      <Button
        variant="outline"
        size="icon-sm"
        aria-label={labels.previousMonth}
        className="ui:shrink-0 ui:justify-self-start"
        onClick={() => onMonthChange(startOfMonth(addMonths(monthAnchor, -1)))}
      >
        <Button.Icon>
          <ChevronLeft className="ui:size-4" />
        </Button.Icon>
      </Button>
      <div className="ui:flex ui:min-w-0 ui:items-center ui:justify-center ui:gap-3 ui:justify-self-center">
        <Select
          value={String(m)}
          onValueChange={(v) => {
            const nextM = Number(v);
            onMonthChange(startOfMonth(new Date(y, nextM, 1)));
          }}
        >
          <Select.Trigger
            aria-label={labels.month}
            className={cn(
              calendarMonthToolbarSelectTriggerClassName,
              "ui:m-0 ui:min-w-37.5 ui:flex-1 ui:text-center ui:text-base ui:font-semibold ui:leading-6 ui:text-text-default ui:border-none ui:capitalize",
            )}
          >
            <Select.Value />
          </Select.Trigger>
          <Select.Content>
            {monthItems.map((item) => (
              <Select.Item
                className="ui:capitalize"
                key={item.value}
                value={item.value}
              >
                {item.label}
              </Select.Item>
            ))}
          </Select.Content>
        </Select>
        <Select
          value={String(y)}
          onValueChange={(v) => {
            const nextY = Number(v);
            onMonthChange(startOfMonth(new Date(nextY, m, 1)));
          }}
        >
          <Select.Trigger
            aria-label={labels.year}
            className={cn(
              calendarMonthToolbarSelectTriggerClassName,
              "ui:m-0 ui:min-w-18.75 ui:flex-1 ui:text-center ui:text-base ui:font-semibold ui:leading-6 ui:text-text-default ui:border-none ui:tabular-nums",
            )}
          >
            <Select.Value />
          </Select.Trigger>
          <Select.Content>
            {years.map((yr) => (
              <Select.Item key={yr} value={String(yr)}>
                {String(yr)}
              </Select.Item>
            ))}
          </Select.Content>
        </Select>
      </div>
      <Button
        variant="outline"
        size="icon-sm"
        aria-label={labels.nextMonth}
        className="ui:shrink-0 ui:justify-self-end"
        onClick={() => onMonthChange(startOfMonth(addMonths(monthAnchor, 1)))}
      >
        <Button.Icon>
          <ChevronRight className="ui:size-4" />
        </Button.Icon>
      </Button>
    </div>
  );
});
CalendarMonthToolbarImpl.displayName = "CalendarMonth.Toolbar";

const CalendarMonthRoot = React.forwardRef<HTMLDivElement, CalendarMonthProps>(
  function CalendarMonthRoot(
    {
      className,
      month,
      events = [],
      weekStartsOn = 1,
      today: todayProp = new Date(),
      locale = enUS,
      onSelectDay,
      onSelectEvent,
      onMonthChange,
      yearSelectBounds,
      compareEvents,
      popoverClassName,
      children,
      ...rest
    },
    ref,
  ) {
    const monthStart = startOfMonth(
      month instanceof Date ? month : new Date(month as string | number),
    );
    const { from: yearSelectFrom, to: yearSelectTo } = resolveYearSelectBounds(
      monthStart,
      yearSelectBounds,
    );

    const weeks = React.useMemo(
      () => buildWeeks(month, weekStartsOn),
      [month, weekStartsOn],
    );

    const today =
      todayProp == null
        ? null
        : startOfDay(
            todayProp instanceof Date
              ? todayProp
              : new Date(todayProp as string | number),
          );

    /** Span (tour) events, and the set of ids that can own child shows. */
    const { spanEvents, childrenByTourId, tourIdSet } = React.useMemo(() => {
      const spans = events.filter(isSpanCalendarMonthEvent);
      const ids = new Set<string>();
      for (const s of spans) if (s.id) ids.add(s.id);
      const byParent = new Map<string, CalendarMonthEvent[]>();
      for (const ev of events) {
        if (isSpanCalendarMonthEvent(ev)) continue;
        if (!ev.parentId || !ids.has(ev.parentId)) continue;
        const prev = byParent.get(ev.parentId) ?? [];
        byParent.set(ev.parentId, [...prev, ev]);
      }
      return { spanEvents: spans, childrenByTourId: byParent, tourIdSet: ids };
    }, [events]);

    /** Standalone timed events (no span, not owned by a tour) keyed by day. */
    const eventsByDayKey = React.useMemo(() => {
      const map = new Map<string, CalendarMonthEvent[]>();
      for (const ev of events) {
        if (isSpanCalendarMonthEvent(ev)) continue;
        if (ev.parentId && tourIdSet.has(ev.parentId)) continue;
        const k = dayKey(
          startOfDay(
            ev.date instanceof Date
              ? ev.date
              : new Date(ev.date as string | number),
          ),
        );
        const prev = map.get(k) ?? [];
        map.set(k, [...prev, ev]);
      }
      return map;
    }, [events, tourIdSet]);

    /** Tour groups (span header + stacked child shows) packed per visible week. */
    const weekLayouts = React.useMemo<CalendarWeekLayout[]>(() => {
      return weeks.map((days) => {
        const rowStart = startOfDay(days[0]!);
        const rowEnd = startOfDay(days[6]!);

        // Bucket each span's children into this week's columns.
        const prepared = spanEvents
          .map((ev) => {
            const clip = clipDayRangeToRow(
              ev.date,
              eventInclusiveEnd(ev),
              rowStart,
              7,
            );
            if (!clip) return null;

            const childrenByCol = new Map<number, CalendarMonthEvent[]>();
            const kids = ev.id ? (childrenByTourId.get(ev.id) ?? []) : [];
            for (const kid of kids) {
              const col = differenceInCalendarDays(
                startOfDay(
                  kid.date instanceof Date
                    ? kid.date
                    : new Date(kid.date as string | number),
                ),
                rowStart,
              );
              if (col < clip.startIdx || col > clip.endIdx) continue;
              const prev = childrenByCol.get(col) ?? [];
              childrenByCol.set(col, [...prev, kid]);
            }

            let maxCol = 0;
            for (const [col, list] of childrenByCol) {
              childrenByCol.set(col, sortCalendarMonthEvents(list, compareEvents));
              maxCol = Math.max(maxCol, list.length);
            }
            const childRows = Math.min(maxCol, MONTH_GROUP_CHILD_ROW_CAP);

            return {
              event: ev,
              startIdx: clip.startIdx,
              endIdx: clip.endIdx,
              continuesLeft:
                differenceInCalendarDays(startOfDay(ev.date), rowStart) < 0,
              continuesRight:
                differenceInCalendarDays(eventInclusiveEnd(ev), rowEnd) > 0,
              childrenByCol,
              childRows,
            };
          })
          .filter((s): s is NonNullable<typeof s> => s !== null);

        const { layout, totalRows } = layoutCalendarGroups(
          prepared.map((p) => ({
            event: p.event,
            startIdx: p.startIdx,
            endIdx: p.endIdx,
            childRows: p.childRows,
          })),
        );

        // Merge lane/topRow back onto the prepared groups (matched by identity).
        const byEvent = new Map(layout.map((l) => [l.event, l]));
        const groups: CalendarWeekTourGroup[] = prepared.map((p) => {
          const l = byEvent.get(p.event)!;
          return {
            event: p.event,
            startIdx: p.startIdx,
            endIdx: p.endIdx,
            continuesLeft: p.continuesLeft,
            continuesRight: p.continuesRight,
            lane: l.lane,
            topRow: l.topRow,
            rowSpan: l.rowSpan,
            childRows: p.childRows,
            childrenByCol: p.childrenByCol,
          };
        });

        return { groups, totalRows };
      });
    }, [spanEvents, childrenByTourId, weeks, compareEvents]);

    const weekIndexByDayKey = React.useMemo(() => {
      const m = new Map<string, number>();
      weeks.forEach((days, wi) => {
        for (const d of days) m.set(dayKey(d), wi);
      });
      return m;
    }, [weeks]);

    const value = React.useMemo<CalendarMonthContextValue>(
      () => ({
        month,
        weekStartsOn,
        today,
        locale,
        weeks,
        eventsByDayKey,
        weekLayouts,
        weekIndexByDayKey,
        onSelectDay,
        onSelectEvent,
        onMonthChange,
        compareEvents,
        popoverClassName,
        yearSelectFrom,
        yearSelectTo,
      }),
      [
        month,
        weekStartsOn,
        today,
        locale,
        weeks,
        eventsByDayKey,
        weekLayouts,
        weekIndexByDayKey,
        onSelectDay,
        onSelectEvent,
        onMonthChange,
        compareEvents,
        popoverClassName,
        yearSelectFrom,
        yearSelectTo,
      ],
    );

    return (
      <CalendarMonthContext.Provider value={value}>
        <div
          ref={ref}
          data-slot="calendar-month"
          className={cn(calendarMonthRootVariants(), className)}
          {...rest}
        >
          {children ?? (
            <>
              {onMonthChange ? <CalendarMonthToolbarImpl /> : null}
              <CalendarMonthHeaderImpl />
              <CalendarMonthBodyImpl />
            </>
          )}
        </div>
      </CalendarMonthContext.Provider>
    );
  },
);
CalendarMonthRoot.displayName = "CalendarMonth";

// ——— Header

export type CalendarMonthHeaderProps = React.ComponentProps<"div"> & {
  weekStartsOn?: 0 | 1;
  locale?: Locale;
};

const CalendarMonthHeaderImpl = React.forwardRef<
  HTMLDivElement,
  CalendarMonthHeaderProps
>(function CalendarMonthHeaderImpl(
  { className, weekStartsOn: weekStartsOnProp, locale: localeProp, ...rest },
  ref,
) {
  const ctx = useCalendarMonthContext("CalendarMonth.Header");
  const weekStartsOn = weekStartsOnProp ?? ctx.weekStartsOn;
  const locale = localeProp ?? ctx.locale;
  // Anchor so `startOfWeek` yields the first weekday in order (date arbitrary).
  const labelStart = startOfWeek(new Date(2024, 0, 8), { weekStartsOn });
  const labels = Array.from({ length: 7 }, (_, i) =>
    format(addDays(labelStart, i), "EEE", { locale }).toUpperCase(),
  );

  return (
    <div
      ref={ref}
      data-slot="calendar-month-header"
      className={cn(calendarMonthHeaderRowVariants(), className)}
      {...rest}
    >
      {labels.map((label, i) => (
        <div
          key={label + String(i)}
          className={calendarMonthHeaderCellVariants({
            isLast: i === 6,
          })}
        >
          {label}
        </div>
      ))}
    </div>
  );
});

// ——— Body

export type CalendarMonthBodyProps = React.ComponentProps<"div"> & {
  children?: React.ReactNode;
};

const CalendarMonthBodyImpl = React.forwardRef<
  HTMLDivElement,
  CalendarMonthBodyProps
>(function CalendarMonthBodyImpl({ className, children, ...rest }, ref) {
  const { locale, month, weeks } =
    useCalendarMonthContext("CalendarMonth.Body");
  const label = format(startOfMonth(month), "MMMM yyyy", { locale });

  return (
    <div
      ref={ref}
      data-slot="calendar-month-body"
      role="grid"
      aria-label={label}
      className={cn("ui:flex ui:flex-col", className)}
      {...rest}
    >
      {children ?? weeks.map((w, i) => <CalendarMonthWeek key={i} days={w} />)}
    </div>
  );
});

// ——— Week

export type CalendarMonthWeekProps = React.ComponentProps<"div"> & {
  days: Date[];
  /**
   * Index of this week within the visible month. When omitted, derived from
   * the parent `CalendarMonth` context.
   */
  weekIndex?: number;
  children?: React.ReactNode;
};

/**
 * One tour group on the week overlay: a faint bordered container wrapping the
 * tour's date range (drawn only when it has children), the tour header bar
 * straddling the container's top edge, and the child show chips elevated on top
 * of the container surface — one column per day, with a `+N` overflow chip.
 */
function CalendarMonthGroupBlock({ group }: { group: CalendarWeekTourGroup }) {
  const labels = useMalbecLabels();
  const { onSelectEvent, popoverClassName } =
    useCalendarMonthContext("CalendarMonth.Week");
  const ev = group.event;
  const tourUnconfirmed = ev.confirmed === false;

  const headerTop =
    MONTH_SPAN_BAR_TOP_OFFSET_PX + group.topRow * MONTH_SPAN_BAR_ROW_PX;
  const header = spanBox(
    group.startIdx,
    group.endIdx,
    group.continuesLeft,
    group.continuesRight,
    MONTH_SPAN_BAR_INSET_PX,
  );
  const hasContainer = group.childRows > 0;
  /**
   * Confirmed tours straddle the header's middle (the opaque header hides the
   * fill above it). Unconfirmed headers are fill-less, so start the container at
   * the header's bottom instead — otherwise the container tint shows through the
   * transparent header and reads as a clip line across the title.
   */
  const containerTopInset = tourUnconfirmed
    ? MONTH_SPAN_BAR_HEIGHT_PX
    : MONTH_GROUP_CONTAINER_TOP_INSET_PX;
  const containerHeight =
    group.childRows * MONTH_SPAN_BAR_ROW_PX +
    MONTH_SPAN_BAR_HEIGHT_PX +
    MONTH_GROUP_CONTAINER_BOTTOM_PAD_PX -
    containerTopInset;

  const rowTop = (offset: number) =>
    headerTop + (1 + offset) * MONTH_SPAN_BAR_ROW_PX;

  const cols: number[] = [];
  for (let c = group.startIdx; c <= group.endIdx; c += 1) cols.push(c);

  return (
    <>
      {hasContainer ? (
        <div
          aria-hidden
          data-slot="calendar-month-group-container"
          className={cn(
            calendarMonthGroupContainerVariants({
              continuesLeft: group.continuesLeft,
              continuesRight: group.continuesRight,
            }),
          )}
          style={{
            top: headerTop + containerTopInset,
            height: containerHeight,
            left: header.left,
            width: header.width,
            backgroundColor: groupContainerBg(ev.color),
            borderColor: groupContainerBorder(ev.color),
            borderStyle: tourUnconfirmed ? "dashed" : undefined,
            // Unconfirmed: square top + no top border so the container reads as
            // continuing straight down from the header (one shape, not two boxes).
            ...(tourUnconfirmed
              ? {
                  borderTopWidth: 0,
                  borderTopLeftRadius: 0,
                  borderTopRightRadius: 0,
                }
              : null),
          }}
        />
      ) : null}
      <CalendarMonthSpanBlock
        {...ev.attributes}
        color={ev.color}
        title={ev.title}
        continuesLeft={group.continuesLeft}
        continuesRight={group.continuesRight}
        unconfirmed={tourUnconfirmed}
        onClick={onSelectEvent ? () => onSelectEvent(ev) : undefined}
        style={{
          top: headerTop,
          height: MONTH_SPAN_BAR_HEIGHT_PX,
          left: header.left,
          width: header.width,
          // Square the bottom corners so the header flows into the container
          // below as one continuous shape (unconfirmed tours only).
          ...(tourUnconfirmed && hasContainer
            ? { borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }
            : null),
        }}
      />
      {/**
       * Padding base lines — travel / rest support days a show reserves around
       * its date. Drawn before the chips so a line reaching into a neighbouring
       * column always sits beneath that column's chip. Only visible (non-overflow)
       * shows carry padding; clipped to the tour's span.
       */}
      {cols.map((col) => {
        const list = group.childrenByCol.get(col);
        if (!list || list.length === 0) return null;
        const overflow = list.length > group.childRows;
        const visibleCount = overflow ? group.childRows - 1 : list.length;
        const barColor = EVENT_PILL_DOT_COLOR[ev.color];
        return list.slice(0, visibleCount).map((kid, i) => {
          const before = paddingLineBox(
            col,
            kid.daysBefore,
            "before",
            group.startIdx,
            group.endIdx,
            group.continuesLeft,
            group.continuesRight,
          );
          const after = paddingLineBox(
            col,
            kid.daysAfter,
            "after",
            group.startIdx,
            group.endIdx,
            group.continuesLeft,
            group.continuesRight,
          );
          if (!before && !after) return null;
          const top =
            rowTop(i) + (MONTH_SPAN_BAR_HEIGHT_PX - MONTH_PAD_LINE_HEIGHT_PX) / 2;
          const baseStyle: React.CSSProperties = {
            top,
            height: MONTH_PAD_LINE_HEIGHT_PX,
            backgroundColor: barColor,
            opacity: MONTH_PAD_LINE_OPACITY,
            borderRadius: 3,
          };
          return (
            <React.Fragment key={`group-pad-${col}-${i}`}>
              {before ? (
                <span
                  aria-hidden
                  data-slot="calendar-month-pad"
                  className="ui:pointer-events-none ui:absolute"
                  style={{
                    ...baseStyle,
                    left: before.left,
                    width: before.width,
                    borderTopRightRadius: 0,
                    borderBottomRightRadius: 0,
                    ...(before.squareOuter
                      ? { borderTopLeftRadius: 0, borderBottomLeftRadius: 0 }
                      : null),
                  }}
                />
              ) : null}
              {after ? (
                <span
                  aria-hidden
                  data-slot="calendar-month-pad"
                  className="ui:pointer-events-none ui:absolute"
                  style={{
                    ...baseStyle,
                    left: after.left,
                    width: after.width,
                    borderTopLeftRadius: 0,
                    borderBottomLeftRadius: 0,
                    ...(after.squareOuter
                      ? { borderTopRightRadius: 0, borderBottomRightRadius: 0 }
                      : null),
                  }}
                />
              ) : null}
            </React.Fragment>
          );
        });
      })}
      {cols.map((col) => {
        const list = group.childrenByCol.get(col);
        if (!list || list.length === 0) return null;
        const overflow = list.length > group.childRows;
        const visibleCount = overflow ? group.childRows - 1 : list.length;
        const box = spanBox(col, col, false, false, MONTH_CELL_PAD_PX);
        const overflowList = list.slice(visibleCount);
        return (
          <React.Fragment key={`group-col-${col}`}>
            {list.slice(0, visibleCount).map((kid, i) => (
              <CalendarMonthEventBlock
                key={kid.id ?? `child-${col}-${i}-${kid.time}-${kid.title}`}
                {...kid.attributes}
                icon={kid.icon}
                color={ev.color}
                time={kid.time}
                title={kid.title}
                railColor={EVENT_PILL_DOT_COLOR[ev.color]}
                unconfirmed={kid.confirmed === false}
                onClick={
                  onSelectEvent
                    ? (e) => {
                        e.stopPropagation();
                        onSelectEvent(kid);
                      }
                    : undefined
                }
                className={cn(
                  calendarMonthGroupChildVariants(),
                  onSelectEvent && "ui:cursor-pointer",
                )}
                style={{
                  top: rowTop(i),
                  height: MONTH_SPAN_BAR_HEIGHT_PX,
                  left: box.left,
                  width: box.width,
                }}
              />
            ))}
            {overflow ? (
              <div
                className="ui:pointer-events-auto ui:absolute"
                style={{
                  top: rowTop(visibleCount),
                  height: MONTH_SPAN_BAR_HEIGHT_PX,
                  left: box.left,
                  width: box.width,
                }}
              >
                <Popover>
                  <Popover.Trigger asChild>
                    <Button
                      variant="ghost"
                      size="md"
                      className="ui:h-[22px] ui:w-full ui:justify-start ui:p-0 ui:px-1.5 ui:text-[10px]"
                      aria-label={labels.moreEvents(overflowList.length)}
                      onClick={(e) => e.stopPropagation()}
                      onPointerDown={(e) => e.stopPropagation()}
                    >
                      +{overflowList.length}
                    </Button>
                  </Popover.Trigger>
                  <Popover.Content
                    align="start"
                    side="bottom"
                    sideOffset={6}
                    className={cn(
                      "ui:flex ui:min-w-55 ui:max-w-[min(320px,var(--radix-popover-content-available-width))] ui:flex-col ui:gap-1 ui:p-2",
                      popoverClassName,
                    )}
                  >
                    {overflowList.map((kid, i) => (
                      <CalendarMonthEventBlock
                        key={
                          kid.id ??
                          `child-of-${col}-${i}-${kid.time}-${kid.title}`
                        }
                        {...kid.attributes}
                        icon={kid.icon}
                        color={ev.color}
                        time={kid.time}
                        title={kid.title}
                        railColor={EVENT_PILL_DOT_COLOR[ev.color]}
                        unconfirmed={kid.confirmed === false}
                        onClick={
                          onSelectEvent
                            ? (e) => {
                                e.stopPropagation();
                                onSelectEvent(kid);
                              }
                            : undefined
                        }
                        className={
                          onSelectEvent ? "ui:cursor-pointer" : undefined
                        }
                      />
                    ))}
                  </Popover.Content>
                </Popover>
              </div>
            ) : null}
          </React.Fragment>
        );
      })}
    </>
  );
}

const CalendarMonthWeek = React.forwardRef<
  HTMLDivElement,
  CalendarMonthWeekProps
>(function CalendarMonthWeek(
  { className, days, weekIndex, children, ...rest },
  ref,
) {
  const { weekLayouts, weekIndexByDayKey } =
    useCalendarMonthContext("CalendarMonth.Week");

  const resolvedWeekIndex =
    weekIndex ?? weekIndexByDayKey.get(dayKey(days[0]!)) ?? -1;
  const layout =
    resolvedWeekIndex >= 0 ? weekLayouts[resolvedWeekIndex] : undefined;

  return (
    <div
      ref={ref}
      data-slot="calendar-month-week"
      role="row"
      className={cn(calendarMonthWeekRowVariants(), className)}
      {...rest}
    >
      {children ??
        days.map((d, i) => (
          <CalendarMonthDay key={dayKey(d)} date={d} isLastInRow={i === 6} />
        ))}
      {layout && layout.groups.length > 0 ? (
        <div
          aria-hidden="false"
          data-slot="calendar-month-span-overlay"
          className={cn(calendarMonthSpanOverlayVariants())}
        >
          {layout.groups.map((group) => (
            <CalendarMonthGroupBlock
              key={
                group.event.id ??
                `group-${group.lane}-${group.startIdx}-${group.event.title}`
              }
              group={group}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
});

// ——— Day

export type CalendarMonthDayProps = Omit<
  React.ComponentProps<"div">,
  "onSelect"
> & {
  date: Date;
  isLastInRow?: boolean;
};

const CalendarMonthDay = React.forwardRef<
  HTMLDivElement,
  CalendarMonthDayProps
>(function CalendarMonthDay(
  {
    className,
    date: dateProp,
    isLastInRow = false,
    onKeyDown,
    onClick,
    ...rest
  },
  ref,
) {
  const labels = useMalbecLabels();
  const {
    month,
    today,
    eventsByDayKey,
    weeks,
    weekLayouts,
    weekIndexByDayKey,
    onSelectDay,
    onSelectEvent,
    compareEvents,
    popoverClassName,
    locale,
  } = useCalendarMonthContext("CalendarMonth.Day");
  const day = startOfDay(
    dateProp instanceof Date ? dateProp : new Date(dateProp as string | number),
  );
  const outside = !isSameMonth(day, startOfMonth(month));
  const isToday =
    today !== null && isSameDay(startOfDay(day), startOfDay(today));
  const k = dayKey(day);
  const dayEvents = eventsByDayKey.get(k) ?? EMPTY_DAY_EVENTS;
  const sortedDayEvents = sortCalendarMonthEvents(dayEvents, compareEvents);
  const weekIndex = weekIndexByDayKey.get(k);
  /**
   * Vertical space the tour-group stack reserves at the top of THIS cell, so
   * standalone timed pills sit below it. Reserved per column (only the tours
   * covering this day), so a pill isn't pushed below lanes that don't reach it.
   * Groups are drawn on the week-level absolute overlay; the cell skips space.
   */
  const weekLayout = weekIndex !== undefined ? weekLayouts[weekIndex] : undefined;
  const colIndex =
    weekIndex !== undefined
      ? (weeks[weekIndex]?.findIndex((d) => isSameDay(startOfDay(d), day)) ?? -1)
      : -1;
  const groupReserveRows =
    weekLayout && colIndex >= 0
      ? weekColumnReserveRows(weekLayout, colIndex)
      : 0;
  const groupReservePx =
    groupReserveRows > 0
      ? groupReserveRows * MONTH_SPAN_BAR_ROW_PX - MONTH_SPAN_BAR_GAP_PX
      : 0;
  const remainingForTimed = MONTH_DAY_VISIBLE_EVENT_LIMIT;
  const visibleDayEvents = sortedDayEvents.slice(0, remainingForTimed);
  const overflowDayEvents = sortedDayEvents.slice(remainingForTimed);
  const selectable = Boolean(onSelectDay);

  const handleActivate = () => {
    onSelectDay?.(day);
  };

  return (
    <div
      ref={ref}
      data-slot="calendar-month-day"
      data-outside={outside ? "true" : undefined}
      data-today={isToday ? "true" : undefined}
      role="gridcell"
      tabIndex={selectable ? 0 : undefined}
      aria-label={format(day, "PPP", { locale })}
      className={cn(
        calendarMonthDayCellVariants({ isLast: isLastInRow }),
        selectable &&
          "ui:cursor-pointer ui:outline-none ui:focus-visible:ring-2 ui:focus-visible:ring-focus ui:focus-visible:ring-offset-1 ui:focus-visible:ring-offset-background-100",
        className,
      )}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented && selectable) handleActivate();
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (e.defaultPrevented) return;
        if (selectable && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          handleActivate();
        }
      }}
      {...rest}
    >
      <div className={cn(calendarMonthDayNumberRowVariants())}>
        {isToday ? (
          <span
            className={cn(calendarMonthTodayIndicatorVariants())}
            aria-hidden={false}
          >
            {format(day, "d")}
          </span>
        ) : (
          <span
            className={cn(
              calendarMonthDayNumberTextVariants({ isOutside: outside }),
            )}
          >
            {format(day, "d")}
          </span>
        )}
      </div>
      {dayEvents.length > 0 || groupReserveRows > 0 ? (
        <div className={cn(calendarMonthEventsStackVariants())}>
          {/**
           * Invisible spacer reserving vertical space for the week's tour-group
           * stack (headers + child rows), so standalone timed pills sit directly
           * below it (the groups are drawn on the week-level absolute overlay).
           */}
          {groupReservePx > 0 ? (
            <div
              aria-hidden
              className="ui:shrink-0"
              style={{ height: groupReservePx }}
            />
          ) : null}
          {visibleDayEvents.map((ev) => (
            <CalendarMonthEventBlock
              key={ev.id ?? `${k}-${ev.time}-${ev.title}`}
              {...ev.attributes}
              icon={ev.icon}
              color={ev.color}
              time={ev.time}
              title={ev.title}
              unconfirmed={ev.confirmed === false}
              onClick={
                onSelectEvent
                  ? (e) => {
                      e.stopPropagation();
                      onSelectEvent(ev);
                    }
                  : undefined
              }
              className={onSelectEvent ? "ui:cursor-pointer" : undefined}
            />
          ))}
          {overflowDayEvents.length > 0 ? (
            <Popover>
              <Popover.Trigger asChild>
                <Button
                  variant="ghost"
                  size="md"
                  className="ui:w-full ui:p-0 ui:text-left ui:justify-start ui:h-5.5"
                  aria-label={labels.moreEvents(overflowDayEvents.length)}
                  onClick={(e) => e.stopPropagation()}
                  onPointerDown={(e) => e.stopPropagation()}
                  onKeyDown={(e) => e.stopPropagation()}
                >
                  +{overflowDayEvents.length}
                </Button>
              </Popover.Trigger>
              <Popover.Content
                align="start"
                side="bottom"
                sideOffset={6}
                className={cn(
                  "ui:flex ui:min-w-55 ui:max-w-[min(320px,var(--radix-popover-content-available-width))] ui:flex-col ui:gap-1 ui:p-2",
                  popoverClassName,
                )}
              >
                {overflowDayEvents.map((ev, i) => (
                  <CalendarMonthEventBlock
                    key={ev.id ?? `${k}-overflow-${i}-${ev.time}-${ev.title}`}
                    {...ev.attributes}
                    icon={ev.icon}
                    color={ev.color}
                    time={ev.time}
                    title={ev.title}
                    unconfirmed={ev.confirmed === false}
                    onClick={
                      onSelectEvent
                        ? (e) => {
                            e.stopPropagation();
                            onSelectEvent(ev);
                          }
                        : undefined
                    }
                    className={onSelectEvent ? "ui:cursor-pointer" : undefined}
                  />
                ))}
              </Popover.Content>
            </Popover>
          ) : null}
        </div>
      ) : null}
    </div>
  );
});

// ——— Event (pill)

export type CalendarMonthEventBlockProps = Omit<
  React.ComponentPropsWithoutRef<"div">,
  "color" | "title"
> & {
  color: CalendarMonthEventColor;
  time?: string;
  title: string;
  /**
   * When set, replaces the leading accent dot with a full-height rail flush to
   * the pill's left edge (used to mark shows nested in a tour). Rendered as an
   * absolute element clipped by the pill's rounded corners — no sharp edges.
   */
  railColor?: string;
  /** Tentative state: no fill, dashed accent outline. */
  unconfirmed?: boolean;
  /** Replaces the accent dot (next to the rail when `railColor` is set). */
  icon?: React.ReactNode;
};

export type CalendarMonthSpanBlockProps = Omit<
  React.ComponentPropsWithoutRef<"div">,
  "color" | "title"
> & {
  color: CalendarMonthEventColor;
  title: string;
  /** Bar continues from the previous week (square left edge). */
  continuesLeft?: boolean;
  /** Bar continues into the next week (square right edge). */
  continuesRight?: boolean;
  /** Tentative state: no fill, dashed accent outline. */
  unconfirmed?: boolean;
};

const eventPillClassName =
  "ui:h-[22px] ui:min-w-0 ui:max-w-full ui:w-full ui:justify-start ui:gap-[5px] ui:rounded-[4px] ui:border-transparent ui:px-1.5 ui:py-0 ui:text-[10px] ui:font-medium ui:leading-[normal] ui:tracking-normal";

const CalendarMonthEventBlock = React.forwardRef<
  HTMLDivElement,
  CalendarMonthEventBlockProps
>(function CalendarMonthEventBlock(
  {
    color,
    time,
    title,
    className,
    railColor,
    unconfirmed,
    icon,
    style,
    ...rest
  },
  ref,
) {
  return (
    <Badge
      ref={ref}
      data-slot="calendar-month-event"
      data-unconfirmed={unconfirmed ? "true" : undefined}
      variant={color as BadgeVariant}
      className={cn(
        eventPillClassName,
        railColor &&
          (unconfirmed
            ? "ui:relative ui:overflow-hidden ui:pl-2.5"
            : "ui:relative ui:overflow-hidden ui:border-0 ui:pl-2.5"),
        className,
      )}
      style={{
        ...(unconfirmed ? unconfirmedChipStyle(color) : null),
        // Shows nested in a tour (they carry a rail) take a thinner outline.
        ...(unconfirmed && railColor ? { borderWidth: 1 } : null),
        ...style,
      }}
      {...rest}
    >
      {/**
       * Leading indicator. A `railColor` renders a full-height rail flush to the
       * left edge (marks a show nested in a tour); the pill's `overflow-hidden`
       * clips its corners to the rounded shape. Otherwise a solid accent dot —
       * inline fill avoids `Badge.Icon` sizing / `bg-(--var)` resolution issues.
       */}
      {railColor ? (
        <span
          aria-hidden
          className="ui:absolute ui:inset-y-0 ui:left-0 ui:w-[3px]"
          style={{
            backgroundColor: railColor,
            opacity: unconfirmed ? 0.55 : 1,
          }}
        />
      ) : null}
      {icon != null ? (
        <span
          aria-hidden
          data-slot="calendar-month-event-icon"
          className="ui:inline-flex ui:shrink-0 ui:items-center ui:[&>svg]:size-3"
        >
          {icon}
        </span>
      ) : railColor ? null : (
        <span
          aria-hidden
          className="ui:inline-block ui:h-1.5 ui:min-h-1.5 ui:min-w-1.5 ui:w-1.5 ui:shrink-0 ui:rounded-full"
          style={{ backgroundColor: EVENT_PILL_DOT_COLOR[color] }}
        />
      )}
      {time ? (
        <Badge.Text
          tone="accent"
          className="ui:shrink-0 ui:min-w-max ui:overflow-visible ui:whitespace-nowrap ui:tabular-nums"
        >
          {time}
        </Badge.Text>
      ) : null}
      <Badge.Text className="ui:min-w-0 ui:flex-1 ui:truncate">
        {title}
      </Badge.Text>
    </Badge>
  );
});
CalendarMonthEventBlock.displayName = "CalendarMonth.Event";

// ——— Span bar (multi-day / all-day)

const CalendarMonthSpanBlock = React.forwardRef<
  HTMLDivElement,
  CalendarMonthSpanBlockProps
>(function CalendarMonthSpanBlock(
  {
    color,
    title,
    continuesLeft = false,
    continuesRight = false,
    unconfirmed,
    className,
    style,
    onClick,
    ...rest
  },
  ref,
) {
  return (
    <Badge
      ref={ref}
      data-slot="calendar-month-span"
      data-unconfirmed={unconfirmed ? "true" : undefined}
      variant={color as BadgeVariant}
      onClick={onClick}
      className={cn(
        calendarMonthSpanBarVariants({
          continuesLeft,
          continuesRight,
          interactive: Boolean(onClick),
        }),
        className,
      )}
      style={{
        ...(unconfirmed ? unconfirmedChipStyle(color) : null),
        ...style,
      }}
      {...rest}
    >
      <Badge.Text
        tone="accent"
        className="ui:min-w-0 ui:flex-1 ui:truncate ui:text-left"
      >
        {title}
      </Badge.Text>
    </Badge>
  );
});
CalendarMonthSpanBlock.displayName = "CalendarMonth.SpanEvent";

const CalendarMonth = Object.assign(CalendarMonthRoot, {
  Header: CalendarMonthHeaderImpl,
  Toolbar: CalendarMonthToolbarImpl,
  Body: CalendarMonthBodyImpl,
  Week: CalendarMonthWeek,
  Day: CalendarMonthDay,
  Event: CalendarMonthEventBlock,
  SpanEvent: CalendarMonthSpanBlock,
}) as React.ForwardRefExoticComponent<
  React.PropsWithoutRef<CalendarMonthProps> &
    React.RefAttributes<HTMLDivElement>
> & {
  Header: typeof CalendarMonthHeaderImpl;
  Toolbar: typeof CalendarMonthToolbarImpl;
  Body: typeof CalendarMonthBodyImpl;
  Week: typeof CalendarMonthWeek;
  Day: typeof CalendarMonthDay;
  Event: typeof CalendarMonthEventBlock;
  SpanEvent: typeof CalendarMonthSpanBlock;
};

export { CalendarMonth };
