"use client";

import type { HTMLAttributes, KeyboardEvent, MouseEvent, ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  type ColumnDef,
  type OnChangeFn,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
  type Table as TanStackTable,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Checkbox } from "../Checkbox/Checkbox";
import { Skeleton } from "../Skeleton/Skeleton";
import { useMalbecLabels } from "../i18n/MalbecLabelsProvider";
import type { MalbecLabels } from "../i18n/labels";
import { Table, type TableAppearance, type TableRootProps } from "../Table/Table";
import { cn } from "../utils/cn";
import { DataTableColumnsToggle } from "./DataTableColumnsToggle";
import { DataTablePagination } from "./DataTablePagination";
import {
  dataTableRootVariants,
  dataTableToolbarVariants,
} from "./data-table-variants";

export type DataTableRenderFooterContext<TData> = {
  table: TanStackTable<TData>;
};

export type DataTableRowEvent =
  | MouseEvent<HTMLTableRowElement>
  | KeyboardEvent<HTMLTableRowElement>;

/**
 * Attributes for one body row (`<tr>`), from `getRowProps`: `data-*` hooks for tests or analytics,
 * `aria-*`, `className`, handlers. The table keeps its own `data-state`, and with `onRowClick` its
 * `role` and `tabIndex`; your handlers run before the table's.
 */
export type DataTableRowProps = Omit<HTMLAttributes<HTMLTableRowElement>, "children"> & {
  [key: `data-${string}`]: string | number | boolean | undefined;
};

type DataTableOnRowSelectionChange<TData> = (selectedRows: TData[]) => void;

interface DataTableBaseProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  /** Shown when there are no rows. Required: apps are ES + EN, so there is no built-in text. */
  emptyLabel: ReactNode;
  /** Class on the outer wrapper (not the bordered `Table` shell). */
  className?: string;
  /** Renders after `<table>` starts (e.g. `<colgroup>`) before the header. */
  tableChildrenStart?: ReactNode;
  /**
   * Toolbar area above the table (e.g. filter + column controls). Use a function to read
   * TanStack `table` (e.g. `<DataTable.ColumnsToggle table={table} />`).
   */
  toolbar?:
    | ReactNode
    | ((ctx: DataTableRenderFooterContext<TData>) => ReactNode);
  /**
   * Renders below the table. Use a function to read TanStack `table` (e.g. selection
   * counts, pagination state).
   */
  footer?:
    | ReactNode
    | ((ctx: DataTableRenderFooterContext<TData>) => ReactNode);
  /**
   * Table shell look. The default is `default` (10px shell, `background-200` header,
   * 58px rows). `dataGrid` is the denser 6px grid with a 48px header.
   */
  tableAppearance?: TableAppearance;
  /** Below 640px each row becomes a card (see `Table`'s `stackOnMobile`). */
  stackOnMobile?: boolean;
  /**
   * Pins the header while the rows scroll. `true`: inside the table shell; give it a height with
   * `tableContainerClassName` (e.g. `ui:max-h-[480px]`). `{ scrollRoot }`: at the top of the page's
   * scroll root (see `Table`'s `stickyHeader`).
   */
  stickyHeader?: TableRootProps["stickyHeader"];
  /** Classes for the bordered, scrolling table shell. */
  tableContainerClassName?: string;
  /**
   * When true, prepends a selection column with checkboxes (header: select all,
   * rows: per-row). Defaults to `false`.
   */
  rowSelection?: boolean;
  /**
   * With `rowSelection`, pins the checkbox column to the left edge while a table wider than its
   * shell scrolls sideways. The pinned cell follows the row's hover and selected background with
   * the row's own transition.
   */
  stickySelectionColumn?: boolean;
  /**
   * Stable id for each row, required for reliable selection. Should match a unique
   * field on `TData` (e.g. `row.id` or `row.uuid`).
   */
  getRowId?: (row: TData) => string;
  /** When false, sorting is disabled. Defaults to `true`. */
  enableSorting?: boolean;
  /**
   * When false, clicking a sorted column flips between ascending and descending instead of
   * clearing the sort on the third click. Use it when the data always has an order (e.g. by date).
   * Defaults to `true`.
   */
  enableSortingRemoval?: boolean;
  /** Controlled sorting. Pair with `onSortingChange`. */
  sorting?: SortingState;
  onSortingChange?: (sorting: SortingState) => void;
  /** Server-side sorting: `data` already comes sorted, the table doesn't reorder it. */
  manualSorting?: boolean;
  /**
   * Rows per page. Turns on client-side pagination; render the page links with
   * `footer={({ table }) => <DataTable.Pagination table={table} />}`.
   */
  pageSize?: number;
  /** Controlled pagination (`pageIndex` is 0-based). Pair with `onPaginationChange`. */
  pagination?: PaginationState;
  onPaginationChange?: (pagination: PaginationState) => void;
  /**
   * Server-side pagination: total rows on the server. `data` is then the current page only and
   * the table doesn't slice it.
   */
  rowCount?: number;
  /**
   * Called when a row is clicked, middle-clicked, or activated with Enter/Space.
   * Receives the resolved row id, the original row data, and the event, so the
   * consumer can check modifiers (`metaKey`/`ctrlKey`) or `button === 1` to open
   * the row somewhere else.
   */
  onRowClick?: (rowId: string, rowData: TData, event: DataTableRowEvent) => void;
  /**
   * Extra attributes for each body row, e.g. `(row) => ({ "data-testid": \`client-${row.id}\` })`.
   * Not applied to the empty or loading rows.
   */
  getRowProps?: (row: TData, rowId: string) => DataTableRowProps;
  /**
   * While `true`, the body shows `skeletonCount` placeholder rows (one `Skeleton` per visible
   * column) instead of `data` or `emptyLabel`, and the table carries `aria-busy`. Defaults to `false`.
   */
  loading?: boolean;
  /** Number of placeholder rows while `loading`. Defaults to 5. */
  skeletonCount?: number;
}

type DataTableWithRowSelectionProps<TData, TValue> = DataTableBaseProps<
  TData,
  TValue
> & {
  rowSelection: true;
  /** Called whenever the selection changes, with the selected rows that are in `data`. */
  onRowSelectionChange?: DataTableOnRowSelectionChange<TData>;
  /**
   * Controlled selection, by row id (pass `getRowId`). Ids of rows that aren't in `data` stay
   * selected, so a selection can span server-side pages; "select all" only toggles the rows on
   * screen. Pair with `onSelectedRowIdsChange`; clear it by passing `[]`.
   */
  selectedRowIds?: string[];
  /** Called with every selected id, including those on other pages. */
  onSelectedRowIdsChange?: (ids: string[]) => void;
};

type DataTableWithoutRowSelectionProps<TData, TValue> = DataTableBaseProps<
  TData,
  TValue
> & {
  rowSelection?: false;
  onRowSelectionChange?: () => void;
  selectedRowIds?: undefined;
  onSelectedRowIdsChange?: undefined;
};

export type DataTableProps<TData, TValue> =
  | DataTableWithRowSelectionProps<TData, TValue>
  | DataTableWithoutRowSelectionProps<TData, TValue>;

function selectColumnDef<TData>(
  labels: Pick<MalbecLabels, "selectAllRows" | "selectRow">,
): ColumnDef<TData, unknown> {
  return {
    id: "select",
    header: ({ table }) => (
      <div className="ui:relative ui:flex ui:h-full ui:items-center ui:justify-center">
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected()
              ? true
              : table.getIsSomePageRowsSelected()
                ? "indeterminate"
                : false
          }
          onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
          aria-label={labels.selectAllRows}
        />
      </div>
    ),
    cell: ({ row }) => (
      <div className="ui:relative ui:flex ui:h-full ui:items-center ui:justify-center">
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(v) => row.toggleSelected(!!v)}
          aria-label={labels.selectRow}
        />
      </div>
    ),
    enableSorting: false,
    enableHiding: false,
  };
}

/**
 * Headless data grid: TanStack `useReactTable` + the design-system `Table` shell.
 * Supports column sorting and optional row selection (checkbox column).
 */
export function DataTable<TData, TValue>({
  columns,
  data,
  emptyLabel,
  className,
  tableChildrenStart,
  toolbar,
  footer,
  tableAppearance = "default",
  stackOnMobile,
  stickyHeader,
  tableContainerClassName,
  rowSelection: rowSelectionEnabled = false,
  stickySelectionColumn = false,
  getRowId,
  enableSorting = true,
  enableSortingRemoval = true,
  sorting: sortingProp,
  onSortingChange,
  manualSorting = false,
  pageSize,
  pagination: paginationProp,
  onPaginationChange,
  rowCount,
  onRowSelectionChange,
  selectedRowIds,
  onSelectedRowIdsChange,
  onRowClick,
  getRowProps,
  loading = false,
  skeletonCount = 5,
}: DataTableProps<TData, TValue>) {
  const [innerSorting, setInnerSorting] = useState<SortingState>([]);
  const sorting = sortingProp ?? innerSorting;
  const handleSortingChange: OnChangeFn<SortingState> = (updater) => {
    const next = typeof updater === "function" ? updater(sorting) : updater;
    if (!sortingProp) setInnerSorting(next);
    onSortingChange?.(next);
  };
  const [innerRowSelection, setInnerRowSelection] = useState<RowSelectionState>({});
  const selectedIdsKey = selectedRowIds?.join("\u0000");
  const controlledRowSelection = useMemo<RowSelectionState | undefined>(
    () =>
      selectedRowIds ? Object.fromEntries(selectedRowIds.map((id) => [id, true])) : undefined,
    // Keyed on the ids, not the array, so a new array with the same ids doesn't re-render rows.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedIdsKey],
  );
  const rowSelection = controlledRowSelection ?? innerRowSelection;
  // Two toggles in the same tick (before the parent passes new ids) must build on each other, so
  // each change starts from the last selection we emitted. After every render it resyncs with
  // what's on screen, so a change the parent rejected doesn't linger.
  const latestSelectionRef = useRef(rowSelection);
  useEffect(() => {
    latestSelectionRef.current = rowSelection;
  });
  const handleRowSelectionChange: OnChangeFn<RowSelectionState> = (updater) => {
    const prev = latestSelectionRef.current;
    const next = typeof updater === "function" ? updater(prev) : updater;
    latestSelectionRef.current = next;
    if (!controlledRowSelection) setInnerRowSelection(next);
    onSelectedRowIdsChange?.(Object.keys(next).filter((id) => next[id]));
  };

  const paginated = paginationProp != null || pageSize != null || rowCount != null;
  const [innerPagination, setInnerPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: pageSize ?? 10,
  });
  const pagination = paginationProp ?? innerPagination;
  const handlePaginationChange: OnChangeFn<PaginationState> = (updater) => {
    const next = typeof updater === "function" ? updater(pagination) : updater;
    if (!paginationProp) setInnerPagination(next);
    onPaginationChange?.(next);
  };

  const { selectAllRows, selectRow } = useMalbecLabels();
  const mergedColumns = useMemo<ColumnDef<TData, TValue>[]>(
    () =>
      rowSelectionEnabled
        ? (
            [selectColumnDef<TData>({ selectAllRows, selectRow })] as ColumnDef<TData, TValue>[]
          ).concat(columns)
        : columns,
    [columns, rowSelectionEnabled, selectAllRows, selectRow],
  );

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns: mergedColumns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    ...(paginated && rowCount == null ? { getPaginationRowModel: getPaginationRowModel() } : {}),
    manualPagination: rowCount != null,
    rowCount,
    getRowId,
    onSortingChange: handleSortingChange,
    manualSorting,
    onRowSelectionChange: rowSelectionEnabled ? handleRowSelectionChange : undefined,
    onPaginationChange: paginated ? handlePaginationChange : undefined,
    state: {
      sorting,
      ...(rowSelectionEnabled ? { rowSelection } : {}),
      ...(paginated ? { pagination } : {}),
    },
    enableRowSelection: rowSelectionEnabled,
    enableSorting,
    enableSortingRemoval,
  });

  const onRowSelectionChangeRef = useRef<
    DataTableOnRowSelectionChange<TData> | undefined
  >(undefined);
  useEffect(() => {
    onRowSelectionChangeRef.current = rowSelectionEnabled
      ? (onRowSelectionChange as DataTableOnRowSelectionChange<TData> | undefined)
      : undefined;
  }, [onRowSelectionChange, rowSelectionEnabled]);

  useEffect(() => {
    if (!rowSelectionEnabled || !onRowSelectionChangeRef.current) return;
    const selectedRows = table
      .getFilteredSelectedRowModel()
      .rows.map((r) => r.original);
    onRowSelectionChangeRef.current(selectedRows);
  }, [rowSelection, rowSelectionEnabled, table]);

  const columnCount = table.getVisibleFlatColumns().length;

  const footerNode = typeof footer === "function" ? footer({ table }) : footer;
  const toolbarNode = typeof toolbar === "function" ? toolbar({ table }) : toolbar;
  const isRowClickable = Boolean(onRowClick);

  return (
    <div
      className={cn(dataTableRootVariants(), className)}
      data-slot="data-table"
      data-row-selection={rowSelectionEnabled || undefined}
    >
      {toolbarNode ? (
        <div
          className={dataTableToolbarVariants()}
          data-slot="data-table-toolbar"
        >
          {toolbarNode}
        </div>
      ) : null}
      <Table
        appearance={tableAppearance}
        stackOnMobile={stackOnMobile}
        stickyHeader={stickyHeader}
        containerClassName={tableContainerClassName}
        aria-busy={loading || undefined}
      >
        {tableChildrenStart}
        <Table.Header>
          {table.getHeaderGroups().map((headerGroup) => (
            <Table.Row key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                return (
                  <Table.Head
                    key={header.id}
                    colSpan={header.colSpan}
                    className={headerThClassName(header, tableAppearance, stickySelectionColumn)}
                    aria-sort={(() => {
                      if (!header.column.getCanSort()) return undefined;
                      const s = header.column.getIsSorted();
                      if (s === "asc") return "ascending";
                      if (s === "desc") return "descending";
                      return undefined;
                    })()}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </Table.Head>
                );
              })}
            </Table.Row>
          ))}
        </Table.Header>
        <Table.Body className="ui:[&>tr:hover]:bg-background-200/50">
          {loading ? (
            Array.from({ length: Math.max(1, skeletonCount) }, (_, index) => (
              <Table.Row
                key={`skeleton-${index}`}
                data-slot="data-table-skeleton-row"
                className="ui:hover:bg-transparent"
              >
                {table.getVisibleLeafColumns().map((column) => (
                  <Table.Cell
                    key={column.id}
                    className={dataCellClassName(column, tableAppearance, stickySelectionColumn)}
                  >
                    <Skeleton
                      className={
                        column.id === "select" ? "ui:mx-auto ui:size-4" : "ui:h-4 ui:w-full"
                      }
                    />
                  </Table.Cell>
                ))}
              </Table.Row>
            ))
          ) : table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => {
              const extra = getRowProps?.(row.original, row.id);
              return (
                <Table.Row
                  {...extra}
                  key={row.id}
                  data-state={row.getIsSelected() ? "selected" : extra?.["data-state"]}
                  className={cn(isRowClickable && "ui:cursor-pointer", extra?.className)}
                  tabIndex={isRowClickable ? 0 : extra?.tabIndex}
                  role={isRowClickable ? "button" : extra?.role}
                  onClick={(event) => {
                    extra?.onClick?.(event);
                    if (!onRowClick || shouldIgnoreRowInteraction(event.target, event.currentTarget)) return;
                    onRowClick(row.id, row.original, event);
                  }}
                  onAuxClick={(event) => {
                    extra?.onAuxClick?.(event);
                    if (event.button !== 1) return;
                    if (!onRowClick || shouldIgnoreRowInteraction(event.target, event.currentTarget)) return;
                    onRowClick(row.id, row.original, event);
                  }}
                  onKeyDown={(event) => {
                    extra?.onKeyDown?.(event);
                    if (!onRowClick || shouldIgnoreRowInteraction(event.target, event.currentTarget)) return;
                    if (event.key !== "Enter" && event.key !== " ") return;
                    event.preventDefault();
                    onRowClick(row.id, row.original, event);
                  }}
                >
                  {row.getVisibleCells().map((cell) => (
                    <Table.Cell
                      key={cell.id}
                      className={dataCellClassName(cell.column, tableAppearance, stickySelectionColumn)}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </Table.Cell>
                  ))}
                </Table.Row>
              );
            })
          ) : (
            <Table.Row className="ui:h-[52px]! ui:hover:bg-transparent">
              <Table.Cell
                colSpan={Math.max(1, columnCount)}
                className={cn(
                  // A plain label reads as EmptyState variant="row": one quiet, left-aligned line.
                  // A ghost EmptyState fills the cell edge to edge.
                  "ui:h-[52px] ui:text-left ui:font-normal ui:text-text-default-muted ui:has-[[data-variant=ghost]]:p-0",
                  // The cell already pads the line: an EmptyState row inside adds no padding of its own.
                  "ui:[&_[data-slot=empty-state][data-inset]]:p-0",
                  tableAppearance === "dataGrid"
                    ? "ui:text-sm"
                    : "ui:text-[13px]",
                )}
              >
                {emptyLabel}
              </Table.Cell>
            </Table.Row>
          )}
        </Table.Body>
      </Table>
      {footerNode ? (
        <div className="ui:mt-2 ui:w-full" data-slot="data-table-footer">
          {footerNode}
        </div>
      ) : null}
    </div>
  );
}

/** Column `meta` the table reads: `thClassName` styles the header cell, `tdClassName` every body cell. */
type ColMeta = { thClassName?: string; tdClassName?: string };

// The row itself has role="button", so a match on the row doesn't count: only an
// interactive element inside it does.
function shouldIgnoreRowInteraction(target: EventTarget | null, row: HTMLElement): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const interactive = target.closest(
    'a, button, input, select, textarea, [role="button"], [data-row-click-ignore]',
  );
  return interactive !== null && interactive !== row;
}

function headerThClassName(
  header: {
    column: { id: string; columnDef: { meta?: unknown } };
  },
  appearance: TableAppearance,
  stickySelection: boolean,
): string | undefined {
  const isSelect = header.column.id === "select";
  return cn(
    isSelect &&
      (appearance === "dataGrid"
        ? "ui:w-8 ui:min-w-8 ui:px-2 ui:py-0 ui:text-center"
        : "ui:w-11 ui:min-w-[44px] ui:px-2 ui:text-center"),
    isSelect &&
      stickySelection && [
        // `!` beats the thead's `[&_th]:*` rules from `stickyHeader`, which are more specific.
        "ui:sticky! ui:left-0 ui:z-(--ui-z-sticky-corner)!",
        // Opaque copy of the header row fill, so scrolled cells don't show through.
        appearance === "dataGrid" ? "ui:bg-background-100" : "ui:bg-background-200",
      ],
    (header.column.columnDef.meta as ColMeta | undefined)?.thClassName,
  );
}

/**
 * The pinned selection cell has to be opaque, so it can't let the row's translucent hover and
 * selected fills show through like the other cells. It paints the row base and lays the same tint
 * on a ::before with the row's transition, so both change in step. Hover wins over selected, as on
 * the row.
 */
const stickySelectionCellClass = [
  "ui:sticky ui:left-0 ui:z-(--ui-z-sticky-column) ui:bg-background-100",
  "ui:before:pointer-events-none ui:before:absolute ui:before:inset-0 ui:before:transition-colors",
  "ui:[tr:hover>&]:before:bg-background-200/50",
  "ui:[tr[data-state=selected]:not(:hover)>&]:before:bg-background-200/80",
];

function dataCellClassName(
  column: { id: string; columnDef: { meta?: unknown } },
  appearance: TableAppearance,
  stickySelection: boolean,
): string | undefined {
  const isSelect = column.id === "select";
  return cn(
    isSelect &&
      (appearance === "dataGrid"
        ? "ui:w-8 ui:min-w-8 ui:px-2 ui:py-0 ui:text-center"
        : "ui:w-11 ui:min-w-[44px] ui:px-2 ui:text-center"),
    isSelect && stickySelection && stickySelectionCellClass,
    (column.columnDef.meta as ColMeta | undefined)?.tdClassName,
  );
}

/** Page links for a paginated table: `footer={({ table }) => <DataTable.Pagination table={table} />}`. */
DataTable.Pagination = DataTablePagination;
/** Show/hide columns menu: `toolbar={({ table }) => <DataTable.ColumnsToggle table={table} />}`. */
DataTable.ColumnsToggle = DataTableColumnsToggle;
