import type { Meta, StoryObj } from "@storybook/react-vite";
import { useMemo, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  type TableRootProps,
} from "./Table";
import {
  ArtistCellContent,
  FechasCellContent,
  MoreActionButton,
  StatusLabel,
} from "./events-sample";
import { eventRowsSample, type EventRow } from "./table-events-sample-data";
import { type TableSortState, toggleTableSort } from "./table-sort-utils";
import {
  TableStoryHeaderIconArtist,
  TableStoryHeaderIconCalendar,
  TableStoryHeaderIconListStatus,
  TableStoryHeaderIconVenue,
} from "./table-story-header-icons";

/**
 * Composed with `Table`, `Table.Header`, `Table.Body`, `Table.Row`, `Table.Cell`, and optional `colgroup` for column widths.
 *
 * ```tsx
 * <Table>
 *   <colgroup>…</colgroup>
 *   <Table.Header>…</Table.Header>
 *   <Table.Body>…</Table.Body>
 * </Table>
 * ```
 */
const meta = {
  title: "Components/Table",
  component: Table,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
} satisfies Meta<TableRootProps>;

export default meta;

type Story = StoryObj<typeof meta>;

export const EventsShell: Story = {
  name: "Composition · events",
  parameters: {
    docs: {
      source: {
        code: `import { Table } from "@obel-arg/malbec-ui";

// Compose the table by hand: an optional <colgroup> for column widths, then
// Table.Header / Table.Body with Table.Row, Table.Head and Table.Cell.
function EventsTable({ rows }: { rows: EventRow[] }) {
  return (
    <Table>
      <colgroup>
        <col className="w-[300px]" />
        <col className="w-[240px]" />
        <col />
      </colgroup>
      <Table.Header>
        <Table.Row>
          <Table.Head>Artista</Table.Head>
          <Table.Head>Venue</Table.Head>
          <Table.Head className="text-right">Acciones</Table.Head>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {rows.map((row) => (
          <Table.Row key={row.id}>
            <Table.Cell>{row.artist}</Table.Cell>
            <Table.Cell className="font-medium uppercase">{row.venue}</Table.Cell>
            <Table.Cell className="text-right">
              <MoreActionButton />
            </Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  );
}`,
      },
    },
  },
  render: () => (
    <div className="ui:mx-auto ui:max-w-[1085px]">
      <Table>
        <colgroup>
          <col className="ui:w-[300px] ui:min-w-0" />
          <col className="ui:w-[240px] ui:min-w-0" />
          <col className="ui:min-w-0" />
          <col className="ui:w-[185px] ui:min-w-0" />
          <col className="ui:w-[110px] ui:shrink-0" />
        </colgroup>
        <Table.Header>
          <Table.Row>
            <Table.Head>
              <div className="ui:flex ui:items-center ui:gap-[5px]">
                <TableStoryHeaderIconArtist />
                <span>Artista</span>
              </div>
            </Table.Head>
            <Table.Head>
              <div className="ui:flex ui:items-center ui:gap-[5px]">
                <TableStoryHeaderIconVenue />
                <span>Venue</span>
              </div>
            </Table.Head>
            <Table.Head>
              <div className="ui:flex ui:items-center ui:gap-[5px]">
                <TableStoryHeaderIconCalendar />
                <span>Fechas</span>
              </div>
            </Table.Head>
            <Table.Head>
              <div className="ui:flex ui:items-center ui:gap-[5px]">
                <TableStoryHeaderIconListStatus />
                <span>Status</span>
              </div>
            </Table.Head>
            <Table.Head className="ui:text-right">Acciones</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {eventRowsSample.map((row) => (
            <Table.Row key={row.id}>
              <Table.Cell className="ui:pl-[13px]! ui:pr-4">
                <ArtistCellContent name={row.artist} imageUrl={row.imageUrl} />
              </Table.Cell>
              <Table.Cell className="ui:font-medium ui:uppercase">
                {row.venue}
              </Table.Cell>
              <Table.Cell>
                <FechasCellContent
                  dateLabel={row.dateLabel}
                  extraDatesLabel={row.extraDatesLabel}
                  chipShadow={row.dateChipShadow}
                />
              </Table.Cell>
              <Table.Cell>
                <div className="ui:inline-flex">
                  <StatusLabel status={row.status} />
                </div>
              </Table.Cell>
              <Table.Cell className="ui:text-right">
                <div className="ui:flex ui:items-center ui:justify-end">
                  <MoreActionButton />
                </div>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </div>
  ),
};

function compareEventRows(
  a: EventRow,
  b: EventRow,
  key: string,
  direction: "asc" | "desc",
) {
  const mult = direction === "asc" ? 1 : -1;
  const va =
    key === "artist"
      ? a.artist
      : key === "venue"
        ? a.venue
        : key === "dateLabel"
          ? a.dateLabel
          : a.status;
  const vb =
    key === "artist"
      ? b.artist
      : key === "venue"
        ? b.venue
        : key === "dateLabel"
          ? b.dateLabel
          : b.status;
  return (
    mult * String(va).localeCompare(String(vb), undefined, { numeric: true })
  );
}

function EventsSortableTable() {
  const [sort, setSort] = useState<TableSortState>(null);

  const sortedRows = useMemo(() => {
    const rows = [...eventRowsSample];
    if (!sort) return rows;
    rows.sort((a, b) => compareEventRows(a, b, sort.key, sort.direction));
    return rows;
  }, [sort]);

  const bind = (columnId: string) => ({
    sort: sort?.key === columnId ? sort.direction : null,
    onSort: () => setSort((prev) => toggleTableSort(columnId, prev)),
  });

  return (
    <div className="ui:mx-auto ui:max-w-[1085px]">
      <Table>
        <colgroup>
          <col className="ui:w-[300px] ui:min-w-0" />
          <col className="ui:w-[240px] ui:min-w-0" />
          <col className="ui:min-w-0" />
          <col className="ui:w-[185px] ui:min-w-0" />
          <col className="ui:w-[110px] ui:shrink-0" />
        </colgroup>
        <Table.Header>
          <Table.Row>
            <Table.SortableHead {...bind("artist")}>
              <div className="ui:flex ui:items-center ui:gap-[5px]">
                <TableStoryHeaderIconArtist />
                <span>Artista</span>
              </div>
            </Table.SortableHead>
            <Table.SortableHead {...bind("venue")}>
              <div className="ui:flex ui:items-center ui:gap-[5px]">
                <TableStoryHeaderIconVenue />
                <span>Venue</span>
              </div>
            </Table.SortableHead>
            <Table.SortableHead {...bind("dateLabel")}>
              <div className="ui:flex ui:items-center ui:gap-[5px]">
                <TableStoryHeaderIconCalendar />
                <span>Fechas</span>
              </div>
            </Table.SortableHead>
            <Table.SortableHead {...bind("status")}>
              <div className="ui:flex ui:items-center ui:gap-[5px]">
                <TableStoryHeaderIconListStatus />
                <span>Status</span>
              </div>
            </Table.SortableHead>
            <Table.Head className="ui:text-right">Acciones</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {sortedRows.map((row) => (
            <Table.Row key={row.id}>
              <Table.Cell className="ui:pl-[13px]! ui:pr-4">
                <ArtistCellContent name={row.artist} imageUrl={row.imageUrl} />
              </Table.Cell>
              <Table.Cell className="ui:font-medium ui:uppercase">
                {row.venue}
              </Table.Cell>
              <Table.Cell>
                <FechasCellContent
                  dateLabel={row.dateLabel}
                  extraDatesLabel={row.extraDatesLabel}
                  chipShadow={row.dateChipShadow}
                />
              </Table.Cell>
              <Table.Cell>
                <div className="ui:inline-flex">
                  <StatusLabel status={row.status} />
                </div>
              </Table.Cell>
              <Table.Cell className="ui:text-right">
                <div className="ui:flex ui:items-center ui:justify-end">
                  <MoreActionButton />
                </div>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </div>
  );
}

export const EventsSortable: Story = {
  name: "Sortable · events",
  render: () => <EventsSortableTable />,
  parameters: {
    docs: {
      source: {
        code: `import { useMemo, useState } from "react";
import { Table } from "@obel-arg/malbec-ui";

type Row = { id: string; artist: string; venue: string };
type Sort = { key: keyof Row; direction: "asc" | "desc" } | null;

function SortableTable({ rows }: { rows: Row[] }) {
  const [sort, setSort] = useState<Sort>(null);

  const sortedRows = useMemo(() => {
    if (!sort) return rows;
    const dir = sort.direction === "asc" ? 1 : -1;
    return [...rows].sort((a, b) => a[sort.key].localeCompare(b[sort.key]) * dir);
  }, [rows, sort]);

  const toggle = (key: keyof Row) =>
    setSort((prev) =>
      prev?.key === key && prev.direction === "asc"
        ? { key, direction: "desc" }
        : { key, direction: "asc" },
    );

  return (
    <Table>
      <Table.Header>
        <Table.Row>
          {/* aria-sort goes on the <th>; the button's name says what the click does next. */}
          <Table.SortableHead
            sort={sort?.key === "artist" ? sort.direction : null}
            onSort={() => toggle("artist")}
          >
            Artista
          </Table.SortableHead>
          <Table.SortableHead
            sort={sort?.key === "venue" ? sort.direction : null}
            onSort={() => toggle("venue")}
          >
            Venue
          </Table.SortableHead>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {sortedRows.map((row) => (
          <Table.Row key={row.id}>
            <Table.Cell>{row.artist}</Table.Cell>
            <Table.Cell className="ui:uppercase">{row.venue}</Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  );
}`,
      },
    },
  },
};

const SHOW_ROWS = [
  { id: "1", show: "Rosario · Metropolitano", date: "12/11", tickets: "8.402", net: "US$ 8.802" },
  { id: "2", show: "Córdoba · Quality", date: "19/11", tickets: "6.115", net: "US$ 6.140" },
  { id: "3", show: "Mendoza · Arena", date: "03/12", tickets: "4.730", net: "US$ 4.975" },
];

/** Resize the window below 640px: each row turns into a card with its column names under the values. */
export const StackOnMobile: Story = {
  name: "Stack on mobile",
  parameters: {
    docs: {
      source: {
        code: `import { Table } from "@obel-arg/malbec-ui";

// Below 640px each row is a card: first cell on top, the rest in a grid with
// their column name underneath. Desktop is unchanged.
<Table stackOnMobile>
  <Table.Header>
    <Table.Row>
      <Table.Head>Show</Table.Head>
      <Table.Head>Fecha</Table.Head>
      <Table.Head className="ui:text-right">Entradas</Table.Head>
      <Table.Head className="ui:text-right">Neto</Table.Head>
    </Table.Row>
  </Table.Header>
  <Table.Body>
    {rows.map((row) => (
      <Table.Row key={row.id}>
        <Table.Cell>{row.show}</Table.Cell>
        <Table.Cell>{row.date}</Table.Cell>
        <Table.Cell className="ui:text-right ui:tabular-nums">{row.tickets}</Table.Cell>
        <Table.Cell className="ui:text-right ui:tabular-nums">{row.net}</Table.Cell>
      </Table.Row>
    ))}
  </Table.Body>
</Table>`,
      },
    },
  },
  render: () => (
    <div className="ui:w-full ui:max-w-[720px]">
      <Table stackOnMobile>
        <Table.Header>
          <Table.Row>
            <Table.Head>Show</Table.Head>
            <Table.Head>Fecha</Table.Head>
            <Table.Head className="ui:text-right">Entradas</Table.Head>
            <Table.Head className="ui:text-right">Neto</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {SHOW_ROWS.map((row) => (
            <Table.Row key={row.id}>
              <Table.Cell>{row.show}</Table.Cell>
              <Table.Cell>{row.date}</Table.Cell>
              <Table.Cell className="ui:text-right ui:tabular-nums">{row.tickets}</Table.Cell>
              <Table.Cell className="ui:text-right ui:tabular-nums">{row.net}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </div>
  ),
};

/**
 * Named parts (`TableHeader`, `TableRow`, `TableCell`, …) are the same components as `Table.Row` &
 * co. Use them from a Server Component: there `Table` is a client reference and `Table.Row` is
 * undefined. The same goes for `AlertTitle`, `BreadcrumbItem`, `DataCardFrame`, …
 */
export const NamedParts: Story = {
  name: "Named parts (Server Components)",
  parameters: {
    docs: {
      source: {
        code: `// app/shows/page.tsx (a Server Component)
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@obel-arg/malbec-ui";

<Table>
  <TableHeader>
    <TableRow>
      <TableHead>Show</TableHead>
      <TableHead className="text-right">Entradas</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    {rows.map((row) => (
      <TableRow key={row.id}>
        <TableCell>{row.show}</TableCell>
        <TableCell className="text-right tabular-nums">{row.tickets}</TableCell>
      </TableRow>
    ))}
  </TableBody>
</Table>`,
      },
    },
  },
  render: () => (
    <div className="ui:w-full ui:max-w-[720px]">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Show</TableHead>
            <TableHead className="ui:text-right">Entradas</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {SHOW_ROWS.map((row) => (
            <TableRow key={row.id}>
              <TableCell>{row.show}</TableCell>
              <TableCell className="ui:text-right ui:tabular-nums">{row.tickets}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  ),
};

/** The rows scroll inside the shell and the header stays on top. */
export const StickyHeader: Story = {
  name: "Sticky header",
  parameters: {
    docs: {
      source: {
        code: `import { Table } from "@obel-arg/malbec-ui";

// The shell becomes the scroller: give it a height with containerClassName.
<Table stickyHeader containerClassName="ui:max-h-[240px]">
  <Table.Header>…</Table.Header>
  <Table.Body>…</Table.Body>
</Table>

// Same on DataTable:
<DataTable stickyHeader tableContainerClassName="ui:max-h-[480px]" … />`,
      },
    },
  },
  render: () => (
    <div className="ui:w-full ui:max-w-[720px]">
      <Table stickyHeader containerClassName="ui:max-h-[240px]">
        <Table.Header>
          <Table.Row>
            <Table.Head>Show</Table.Head>
            <Table.Head>Fecha</Table.Head>
            <Table.Head className="ui:text-right">Entradas</Table.Head>
            <Table.Head className="ui:text-right">Neto</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {[0, 1, 2, 3].flatMap((round) =>
            SHOW_ROWS.map((row) => (
              <Table.Row key={`${row.id}-${round}`}>
                <Table.Cell>{row.show}</Table.Cell>
                <Table.Cell>{row.date}</Table.Cell>
                <Table.Cell className="ui:text-right ui:tabular-nums">{row.tickets}</Table.Cell>
                <Table.Cell className="ui:text-right ui:tabular-nums">{row.net}</Table.Cell>
              </Table.Row>
            )),
          )}
        </Table.Body>
      </Table>
    </div>
  ),
};
