import type { ColumnDef } from "@tanstack/react-table";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useMemo, useState } from "react";
import { Command } from "../Command/Command";
import { FloatingBar } from "../FloatingBar/FloatingBar";
import { Popover } from "../Popover/Popover";
import {
  ArtistCellContent,
  FechasCellContent,
  MoreActionButton,
  StatusLabel,
} from "../Table/events-sample";
import {
  eventRowsSample,
  type EventRow,
} from "../Table/table-events-sample-data";
import {
  TableStoryHeaderIconArtist,
  TableStoryHeaderIconCalendar,
  TableStoryHeaderIconListStatus,
  TableStoryHeaderIconVenue,
} from "../Table/table-story-header-icons";
import { DataTable, type DataTableProps } from "./DataTable";
import { SortableColumnHeader } from "./sortable-column-header";

/**
 * [TanStack Table](https://tanstack.com/table) wrapper. Build a `ColumnDef[]` (see `useEventColumns` in this
 * file), then pass `data`, `getRowId`, and optional `tableChildrenStart` (e.g. `<colgroup>`) and `rowSelection`.
 *
 * ```tsx
 * <DataTable
 *   getRowId={(r) => r.id}
 *   columns={columns}
 *   data={rows}
 *   emptyLabel="Sin eventos"
 *   tableChildrenStart={colgroup}
 * />
 * ```
 */
const meta = {
  title: "Components/DataTable",
  parameters: { layout: "padded" },
  tags: ["autodocs"],
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

const colgroup = (
  <colgroup>
    <col className="ui:w-8" />
    <col className="ui:w-[300px] ui:min-w-0" />
    <col className="ui:w-[240px] ui:min-w-0" />
    <col className="ui:min-w-0" />
    <col className="ui:w-[185px] ui:min-w-0" />
    <col className="ui:w-[110px] ui:shrink-0" />
  </colgroup>
);

const colgroupNoSelect = (
  <colgroup>
    <col className="ui:w-[300px] ui:min-w-0" />
    <col className="ui:w-[240px] ui:min-w-0" />
    <col className="ui:min-w-0" />
    <col className="ui:w-[185px] ui:min-w-0" />
    <col className="ui:w-[110px] ui:shrink-0" />
  </colgroup>
);

function useEventColumns() {
  return useMemo<ColumnDef<EventRow>[]>(
    () => [
      {
        id: "artist",
        accessorKey: "artist",
        header: ({ column }) => (
          <SortableColumnHeader column={column} icon={<TableStoryHeaderIconArtist />}>
            Artista
          </SortableColumnHeader>
        ),
        cell: ({ row }) => (
          <ArtistCellContent
            name={row.original.artist}
            imageUrl={row.original.imageUrl}
          />
        ),
      },
      {
        accessorKey: "venue",
        header: ({ column }) => (
          <SortableColumnHeader column={column} icon={<TableStoryHeaderIconVenue />}>
            Venue
          </SortableColumnHeader>
        ),
        cell: (ctx) => (
          <span className="ui:font-medium ui:uppercase">
            {String(ctx.getValue())}
          </span>
        ),
      },
      {
        id: "fechas",
        accessorKey: "dateLabel",
        header: ({ column }) => (
          <SortableColumnHeader column={column} icon={<TableStoryHeaderIconCalendar />}>
            Fechas
          </SortableColumnHeader>
        ),
        cell: ({ row }) => (
          <FechasCellContent
            dateLabel={row.original.dateLabel}
            extraDatesLabel={row.original.extraDatesLabel}
            chipShadow={row.original.dateChipShadow}
          />
        ),
      },
      {
        id: "status",
        accessorKey: "status",
        header: ({ column }) => (
          <SortableColumnHeader column={column} icon={<TableStoryHeaderIconListStatus />}>
            Status
          </SortableColumnHeader>
        ),
        cell: (ctx) => (
          <div className="ui:inline-flex">
            <StatusLabel status={ctx.row.original.status} />
          </div>
        ),
      },
      {
        id: "actions",
        header: ({ column }) => (
          <SortableColumnHeader
            column={column}
            className="ui:w-full ui:justify-end"
          >
            <span>Acciones</span>
          </SortableColumnHeader>
        ),
        cell: () => (
          <div className="ui:flex ui:items-center ui:justify-end">
            <MoreActionButton />
          </div>
        ),
        enableSorting: false,
      },
    ],
    [],
  );
}

function DataTableWithColumns(
  props: Pick<
    DataTableProps<EventRow, unknown>,
    "data" | "emptyLabel" | "tableChildrenStart"
  > & { rowSelection?: boolean },
) {
  const columns = useEventColumns();
  return (
    <div className="ui:mx-auto ui:max-w-[1085px]">
      <DataTable
        tableChildrenStart={props.tableChildrenStart}
        getRowId={(r) => r.id}
        {...(props.rowSelection ? { rowSelection: true as const } : {})}
        columns={columns}
        data={props.data}
        emptyLabel={props.emptyLabel}
      />
    </div>
  );
}

const DATA_TABLE_COLUMNS_SNIPPET = `import type { ColumnDef } from "@tanstack/react-table";
import { DataTable, SortableColumnHeader } from "@obel-arg/malbec-ui";

// Build a TanStack ColumnDef[]. Wrap header content in SortableColumnHeader to
// get click-to-sort (\`icon\` adds a leading glyph, \`align="right"\` for numbers);
// set \`enableSorting: false\` to opt a column out. For server-side sorting pass
// \`sorting\`, \`onSortingChange\` and \`manualSorting\` to DataTable.
const columns: ColumnDef<EventRow>[] = [
  {
    id: "artist",
    accessorKey: "artist",
    header: ({ column }) => <SortableColumnHeader column={column}>Artista</SortableColumnHeader>,
    cell: ({ row }) => <ArtistCell name={row.original.artist} imageUrl={row.original.imageUrl} />,
  },
  {
    accessorKey: "venue",
    header: ({ column }) => <SortableColumnHeader column={column}>Venue</SortableColumnHeader>,
    cell: (ctx) => <span className="uppercase">{String(ctx.getValue())}</span>,
  },
  {
    id: "status",
    accessorKey: "status",
    header: ({ column }) => <SortableColumnHeader column={column}>Status</SortableColumnHeader>,
    cell: (ctx) => <StatusLabel status={ctx.row.original.status} />,
  },
  {
    id: "actions",
    header: () => <span>Acciones</span>,
    cell: () => <MoreActionButton />,
    enableSorting: false,
  },
];`;

export const Events: Story = {
  render: () => (
    <DataTableWithColumns
      data={eventRowsSample}
      emptyLabel="Sin eventos"
      tableChildrenStart={colgroupNoSelect}
    />
  ),
  parameters: {
    docs: {
      source: {
        code: `${DATA_TABLE_COLUMNS_SNIPPET}

function EventsTable({ data }: { data: EventRow[] }) {
  return (
    <DataTable
      getRowId={(r) => r.id}
      columns={columns}
      data={data}
      emptyLabel="Sin eventos"
      tableChildrenStart={<colgroup>{/* column widths */}</colgroup>}
    />
  );
}`,
      },
    },
  },
};

const ASSIGNABLE_PEOPLE = [
  "Ana Martínez",
  "Bruno Pérez",
  "Carla Rossi",
  "Diego López",
  "Elena García",
  "Federico Silva",
  "Gabriela Núñez",
];

const AssignPeopleIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M19 8v6" />
    <path d="M22 11h-6" />
  </svg>
);

const SquarePenIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z" />
  </svg>
);

const TrashIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 6h18" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
    <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
  </svg>
);

function MultiSelectWithFloatingBar() {
  const columns = useEventColumns();
  // `key` remounts the DataTable to clear its internal selection state when
  // the user dismisses the floating bar — the table doesn't expose an
  // imperative deselect API, so a re-mount is the simplest reset.
  const [resetKey, setResetKey] = useState(0);
  const [selectedCount, setSelectedCount] = useState(0);
  // Keep showing the last non-zero count during the exit animation so the bar
  // doesn't flash "0 Selected" while sliding down.
  const [displayCount, setDisplayCount] = useState(0);
  if (selectedCount > 0 && selectedCount !== displayCount) {
    setDisplayCount(selectedCount);
  }

  return (
    <div className="ui:mx-auto ui:max-w-[1085px]">
      <DataTable
        key={resetKey}
        tableChildrenStart={colgroup}
        getRowId={(r) => r.id}
        columns={columns}
        data={eventRowsSample}
        emptyLabel="Sin eventos"
        rowSelection
        onRowSelectionChange={(rows) => setSelectedCount(rows.length)}
      />
      <div className="ui:fixed ui:left-1/2 ui:bottom-[48px] ui:-translate-x-1/2 ui:z-50">
        <FloatingBar open={selectedCount > 0}>
          <FloatingBar.Count>
            <strong>{displayCount}&nbsp;</strong> Selected
          </FloatingBar.Count>
          <FloatingBar.Actions>
            <Popover>
              <Popover.Trigger asChild>
                <FloatingBar.Trigger emphasis="strong">
                  <FloatingBar.Trigger.Icon>
                    <AssignPeopleIcon />
                  </FloatingBar.Trigger.Icon>
                  <FloatingBar.Trigger.Text>
                    Asignar personas
                  </FloatingBar.Trigger.Text>
                </FloatingBar.Trigger>
              </Popover.Trigger>
              <Popover.Content
                side="top"
                align="start"
                sideOffset={8}
                className="ui:p-0 ui:w-[240px]"
              >
                <Command>
                  <Command.Input placeholder="Buscar persona…" />
                  <Command.List>
                    <Command.Empty>Sin resultados.</Command.Empty>
                    <Command.Group>
                      {ASSIGNABLE_PEOPLE.map((person) => (
                        <Command.Item key={person} value={person}>
                          {person}
                        </Command.Item>
                      ))}
                    </Command.Group>
                  </Command.List>
                </Command>
              </Popover.Content>
            </Popover>
            <FloatingBar.Trigger>
              <FloatingBar.Trigger.Icon>
                <SquarePenIcon />
              </FloatingBar.Trigger.Icon>
              <FloatingBar.Trigger.Text>Editar</FloatingBar.Trigger.Text>
            </FloatingBar.Trigger>
            <FloatingBar.Trigger>
              <FloatingBar.Trigger.Icon>
                <TrashIcon />
              </FloatingBar.Trigger.Icon>
              <FloatingBar.Trigger.Text>Borrar</FloatingBar.Trigger.Text>
            </FloatingBar.Trigger>
          </FloatingBar.Actions>
          <FloatingBar.Close
            aria-label="Clear selection"
            onClick={() => {
              setSelectedCount(0);
              setResetKey((k) => k + 1);
            }}
          />
        </FloatingBar>
      </div>
    </div>
  );
}

export const MultiSelectWithBar: Story = {
  name: "With FloatingBar on multi-select",
  parameters: {
    layout: "padded",
    docs: {
      source: {
        code: `import { useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Command, DataTable, FloatingBar, Popover } from "@obel-arg/malbec-ui";

function MultiSelectTable({
  columns,
  data,
}: {
  columns: ColumnDef<EventRow>[]; // include a checkbox column to enable selection
  data: EventRow[];
}) {
  // The DataTable owns its selection state, so bump a \`key\` to remount and
  // clear the selection when the user dismisses the bar.
  const [resetKey, setResetKey] = useState(0);
  const [selectedCount, setSelectedCount] = useState(0);

  return (
    <>
      <DataTable
        key={resetKey}
        getRowId={(r) => r.id}
        columns={columns}
        data={data}
        emptyLabel="Sin eventos"
        rowSelection
        onRowSelectionChange={(rows) => setSelectedCount(rows.length)}
      />
      <div className="fixed left-1/2 bottom-12 -translate-x-1/2 z-50">
        <FloatingBar open={selectedCount > 0}>
          <FloatingBar.Count>
            <strong>{selectedCount}&nbsp;</strong> Selected
          </FloatingBar.Count>
          <FloatingBar.Actions>
            <Popover>
              <Popover.Trigger asChild>
                <FloatingBar.Trigger emphasis="strong">
                  <FloatingBar.Trigger.Text>Asignar personas</FloatingBar.Trigger.Text>
                </FloatingBar.Trigger>
              </Popover.Trigger>
              <Popover.Content side="top" align="start">
                <Command>
                  <Command.Input placeholder="Buscar persona…" />
                  <Command.List>
                    <Command.Empty>Sin resultados.</Command.Empty>
                    <Command.Group>
                      <Command.Item value="ana">Ana</Command.Item>
                    </Command.Group>
                  </Command.List>
                </Command>
              </Popover.Content>
            </Popover>
            <FloatingBar.Trigger>
              <FloatingBar.Trigger.Text>Borrar</FloatingBar.Trigger.Text>
            </FloatingBar.Trigger>
          </FloatingBar.Actions>
          <FloatingBar.Close
            aria-label="Clear selection"
            onClick={() => {
              setSelectedCount(0);
              setResetKey((k) => k + 1);
            }}
          />
        </FloatingBar>
      </div>
    </>
  );
}`,
      },
    },
  },
  render: () => <MultiSelectWithFloatingBar />,
};

export const RowSelection: Story = {
  name: "With row checkboxes",
  render: () => (
    <DataTableWithColumns
      data={eventRowsSample}
      emptyLabel="Sin eventos"
      rowSelection
      tableChildrenStart={colgroup}
    />
  ),
  parameters: {
    docs: {
      source: {
        code: `${DATA_TABLE_COLUMNS_SNIPPET}

// Pass \`rowSelection\` to prepend the checkbox column (select all + per row).
function EventsTable({ data }: { data: EventRow[] }) {
  return (
    <DataTable
      getRowId={(r) => r.id}
      rowSelection
      columns={columns}
      data={data}
      emptyLabel="Sin eventos"
      tableChildrenStart={<colgroup>{/* column widths */}</colgroup>}
    />
  );
}`,
      },
    },
  },
};

export const Empty: Story = {
  render: () => (
    <DataTableWithColumns
      data={[]}
      emptyLabel="Sin eventos"
      tableChildrenStart={colgroupNoSelect}
    />
  ),
  parameters: {
    docs: {
      source: {
        code: `${DATA_TABLE_COLUMNS_SNIPPET}

// With no data, \`emptyLabel\` is shown in place of the rows.
function EventsTable() {
  return (
    <DataTable
      getRowId={(r) => r.id}
      columns={columns}
      data={[]}
      emptyLabel="Sin eventos"
      tableChildrenStart={<colgroup>{/* column widths */}</colgroup>}
    />
  );
}`,
      },
    },
  },
};

const manyEventRows: EventRow[] = Array.from({ length: 8 }, (_, page) =>
  eventRowsSample.map((row) => ({ ...row, id: `${row.id}-${page}` })),
).flat();

function PaginatedEventsTable() {
  const columns = useEventColumns();
  return (
    <div className="ui:mx-auto ui:max-w-[1085px]">
      <DataTable
        getRowId={(r) => r.id}
        columns={columns}
        data={manyEventRows}
        emptyLabel="Sin eventos"
        tableChildrenStart={colgroupNoSelect}
        pageSize={5}
        footer={({ table }) => <DataTable.Pagination table={table} />}
      />
    </div>
  );
}

export const Paginated: Story = {
  name: "With pagination",
  render: () => <PaginatedEventsTable />,
  parameters: {
    docs: {
      source: {
        code: `${DATA_TABLE_COLUMNS_SNIPPET}

// Client-side: \`pageSize\` slices \`data\`. DataTable.Pagination hides itself when
// everything fits in one page.
<DataTable
  columns={columns}
  data={rows}
  emptyLabel="Sin eventos"
  pageSize={5}
  footer={({ table }) => <DataTable.Pagination table={table} />}
/>

// Server-side: \`data\` is the current page, \`rowCount\` the total on the server.
const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 25 });
const { rows, total } = useEvents(pagination);

<DataTable
  columns={columns}
  data={rows}
  emptyLabel="Sin eventos"
  rowCount={total}
  pagination={pagination}
  onPaginationChange={setPagination}
  footer={({ table }) => <DataTable.Pagination table={table} />}
/>`,
      },
    },
  },
};

function EventsTableWithColumnsToggle() {
  const columns = useEventColumns();
  return (
    <div className="ui:mx-auto ui:max-w-[1085px]">
      <DataTable
        getRowId={(r) => r.id}
        columns={columns}
        data={eventRowsSample}
        emptyLabel="Sin eventos"
        toolbar={({ table }) => <DataTable.ColumnsToggle table={table} />}
      />
    </div>
  );
}

export const ColumnsToggle: Story = {
  name: "With columns toggle",
  render: () => <EventsTableWithColumnsToggle />,
  parameters: {
    docs: {
      source: {
        code: `${DATA_TABLE_COLUMNS_SNIPPET}

// Lists every column that can hide (\`enableHiding: false\` opts one out). The menu
// shows \`meta.label\`, else a string \`header\`, else the column id.
<DataTable
  columns={columns}
  data={rows}
  emptyLabel="Sin eventos"
  toolbar={({ table }) => <DataTable.ColumnsToggle table={table} />}
/>`,
      },
    },
  },
};

type SettlementRow = {
  id: string;
  show: string;
  venue: string;
  city: string;
  date: string;
  tickets: number;
  gross: number;
};

const settlementRows: SettlementRow[] = [
  { id: "s1", show: "Rosario · Metropolitano", venue: "Metropolitano", city: "Rosario", date: "12/03/2027", tickets: 4180, gross: 125400000 },
  { id: "s2", show: "Córdoba · Quality Espacio", venue: "Quality Espacio", city: "Córdoba", date: "19/03/2027", tickets: 3920, gross: 117600000 },
  { id: "s3", show: "Mendoza · Arena Maipú", venue: "Arena Maipú", city: "Mendoza", date: "26/03/2027", tickets: 2870, gross: 86100000 },
  { id: "s4", show: "La Plata · Estadio Único", venue: "Estadio Único", city: "La Plata", date: "02/04/2027", tickets: 21500, gross: 645000000 },
];

const amount = new Intl.NumberFormat("es-AR");

const settlementColumns: ColumnDef<SettlementRow, unknown>[] = [
  { accessorKey: "show", header: "Show" },
  { accessorKey: "venue", header: "Venue" },
  { accessorKey: "city", header: "Ciudad" },
  { accessorKey: "date", header: "Fecha" },
  {
    accessorKey: "tickets",
    header: "Tickets",
    cell: ({ getValue }) => amount.format(getValue<number>()),
    meta: { thClassName: "ui:text-right", tdClassName: "ui:text-right ui:tabular-nums" },
  },
  {
    accessorKey: "gross",
    header: "Bruto (ARS)",
    cell: ({ getValue }) => amount.format(getValue<number>()),
    meta: { thClassName: "ui:text-right", tdClassName: "ui:text-right ui:tabular-nums" },
  },
];

export const ColumnCellClasses: Story = {
  name: "With column cell classes",
  render: () => (
    <DataTable
      getRowId={(r) => r.id}
      columns={settlementColumns}
      data={settlementRows}
      emptyLabel="Sin shows"
      enableSorting={false}
    />
  ),
  parameters: {
    docs: {
      source: {
        code: `// \`meta.thClassName\` styles the header cell, \`meta.tdClassName\` every body cell of the column.
const columns: ColumnDef<SettlementRow>[] = [
  { accessorKey: "show", header: "Show" },
  {
    accessorKey: "gross",
    header: "Bruto (ARS)",
    cell: ({ getValue }) => amount.format(getValue<number>()),
    meta: { thClassName: "ui:text-right", tdClassName: "ui:text-right ui:tabular-nums" },
  },
];

<DataTable getRowId={(r) => r.id} columns={columns} data={rows} emptyLabel="Sin shows" />`,
      },
    },
  },
};

export const RowAttributes: Story = {
  name: "With row attributes",
  render: () => (
    <DataTable
      getRowId={(r) => r.id}
      columns={settlementColumns}
      data={settlementRows}
      emptyLabel="Sin shows"
      enableSorting={false}
      getRowProps={(row, rowId) => ({ "data-testid": `settlement-${rowId}`, "data-show": row.show })}
    />
  ),
  parameters: {
    docs: {
      source: {
        code: `// \`getRowProps\` puts attributes on each body <tr>: test ids, data-* hooks, aria-*, a class.
<DataTable
  getRowId={(r) => r.id}
  columns={columns}
  data={rows}
  emptyLabel="Sin shows"
  getRowProps={(row, rowId) => ({ "data-testid": \`settlement-\${rowId}\`, "data-show": row.show })}
/>

// In a test: screen.getByTestId("settlement-1")`,
      },
    },
  },
};

export const Loading: Story = {
  render: () => (
    <DataTable
      getRowId={(r) => r.id}
      columns={settlementColumns}
      data={[]}
      emptyLabel="Sin shows"
      enableSorting={false}
      loading
      skeletonCount={4}
    />
  ),
  parameters: {
    docs: {
      source: {
        code: `// While the first page loads, the body shows placeholder rows (one per column) and the
// table carries aria-busy. \`skeletonCount\` defaults to 5.
const { data, isLoading } = useQuery(showsQuery);

<DataTable
  getRowId={(r) => r.id}
  columns={columns}
  data={data ?? []}
  emptyLabel="Sin shows"
  loading={isLoading}
  skeletonCount={4}
/>`,
      },
    },
  },
};

// Wide enough to overflow a narrow shell, so the rows scroll sideways.
const wideSettlementColumns: ColumnDef<SettlementRow, unknown>[] = settlementColumns.map((column) => {
  const meta = column.meta as { thClassName?: string; tdClassName?: string } | undefined;
  return { ...column, meta: { ...meta, thClassName: `${meta?.thClassName ?? ""} ui:min-w-[220px]`.trim() } };
});

export const StickySelectionColumn: Story = {
  name: "With sticky selection column",
  render: () => (
    <div className="ui:max-w-[720px]">
      <DataTable
        getRowId={(r) => r.id}
        columns={wideSettlementColumns}
        data={settlementRows}
        emptyLabel="Sin shows"
        enableSorting={false}
        rowSelection
        stickySelectionColumn
      />
    </div>
  ),
  parameters: {
    docs: {
      source: {
        code: `// In a table wider than its container, \`stickySelectionColumn\` keeps the checkboxes
// pinned while the rows scroll sideways. The cell follows the row's hover and selected
// background with the same transition.
<DataTable
  getRowId={(r) => r.id}
  columns={columns}
  data={rows}
  emptyLabel="Sin shows"
  rowSelection
  stickySelectionColumn
/>`,
      },
    },
  },
};

const allSettlementRows: SettlementRow[] = [
  ...settlementRows,
  { id: "s5", show: "Tucumán · Hipódromo", venue: "Hipódromo", city: "Tucumán", date: "09/04/2027", tickets: 9800, gross: 294000000 },
  { id: "s6", show: "Salta · Delmi", venue: "Delmi", city: "Salta", date: "16/04/2027", tickets: 4100, gross: 123000000 },
  { id: "s7", show: "Neuquén · Ruca Che", venue: "Ruca Che", city: "Neuquén", date: "23/04/2027", tickets: 3600, gross: 108000000 },
  { id: "s8", show: "Mar del Plata · Polideportivo", venue: "Polideportivo", city: "Mar del Plata", date: "30/04/2027", tickets: 6200, gross: 186000000 },
];

function SettlementsSelectionAcrossPages() {
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 4 });
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  // What the server would return for the current page.
  const page = allSettlementRows.slice(
    pagination.pageIndex * pagination.pageSize,
    (pagination.pageIndex + 1) * pagination.pageSize,
  );
  return (
    <div className="ui:flex ui:flex-col ui:gap-3">
      <div className="ui:flex ui:items-center ui:gap-3 ui:text-sm ui:text-text-default">
        <span data-testid="selected-count">{selectedIds.length} seleccionados</span>
        <button type="button" className="ui:underline" onClick={() => setSelectedIds([])}>
          Limpiar selección
        </button>
      </div>
      <DataTable
        getRowId={(r) => r.id}
        columns={settlementColumns}
        data={page}
        emptyLabel="Sin shows"
        enableSorting={false}
        rowSelection
        selectedRowIds={selectedIds}
        onSelectedRowIdsChange={setSelectedIds}
        pagination={pagination}
        onPaginationChange={setPagination}
        rowCount={allSettlementRows.length}
        footer={({ table }) => <DataTable.Pagination table={table} />}
      />
    </div>
  );
}

export const SelectionAcrossPages: Story = {
  name: "With selection across server pages",
  render: () => <SettlementsSelectionAcrossPages />,
  parameters: {
    docs: {
      source: {
        code: `// Controlled selection by row id. Ids from other pages stay selected; "select all" only
// toggles the rows on screen. Clear it by setting [].
const [selectedIds, setSelectedIds] = useState<string[]>([]);

<DataTable
  getRowId={(r) => r.id}
  columns={columns}
  data={page}
  emptyLabel="Sin shows"
  rowSelection
  selectedRowIds={selectedIds}
  onSelectedRowIdsChange={setSelectedIds}
  pagination={pagination}
  onPaginationChange={setPagination}
  rowCount={total}
  footer={({ table }) => <DataTable.Pagination table={table} />}
/>`,
      },
    },
  },
};

const manySettlementRows: SettlementRow[] = Array.from({ length: 3 }, (_, round) =>
  allSettlementRows.map((row) => ({ ...row, id: `${row.id}-${round}` })),
).flat();

function SettlementsInScrollingPage() {
  // The element that scrolls the page; in an app, the workspace's scroll container.
  const [scrollRoot, setScrollRoot] = useState<HTMLDivElement | null>(null);
  return (
    <div ref={setScrollRoot} className="ui:h-[480px] ui:overflow-y-auto ui:bg-background-200 ui:p-6">
      <p className="ui:mb-4 ui:text-sm ui:text-text-default">Shows del trimestre</p>
      <div className="ui:max-w-[720px]">
        <DataTable
          getRowId={(r) => r.id}
          columns={wideSettlementColumns}
          data={manySettlementRows}
          emptyLabel="Sin shows"
          enableSorting={false}
          rowSelection
          stickySelectionColumn
          stickyHeader={{ scrollRoot }}
        />
      </div>
    </div>
  );
}

export const StickyHeaderInScrollingPage: Story = {
  name: "With header pinned to the page scroll",
  render: () => <SettlementsInScrollingPage />,
  parameters: {
    docs: {
      source: {
        code: `// The page scrolls, not the table. The header stays at the top of \`scrollRoot\` until the
// last row goes by, even though the table also scrolls sideways. Omit \`scrollRoot\` to use the
// nearest ancestor that scrolls (or the window); pass \`null\` while it isn't mounted yet.
<DataTable
  getRowId={(r) => r.id}
  columns={columns}
  data={rows}
  emptyLabel="Sin shows"
  stickyHeader={{ scrollRoot: workspaceScrollEl }}
/>`,
      },
    },
  },
};
