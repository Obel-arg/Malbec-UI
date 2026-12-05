import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "./DataTable";

type Row = { id: string; artist: string };
const columns: ColumnDef<Row, unknown>[] = [{ accessorKey: "artist", header: "Artist" }];
const data: Row[] = [
  { id: "1", artist: "Rosario · Metropolitano" },
  { id: "2", artist: "Córdoba · Quality Espacio" },
];

describe("DataTable getRowProps", () => {
  it("puts the returned attributes and class on each body row", () => {
    render(
      <DataTable<Row, unknown>
        columns={columns}
        data={data}
        emptyLabel="Sin resultados"
        getRowId={(r) => r.id}
        getRowProps={(row, rowId) => ({
          "data-testid": `show-${rowId}`,
          "data-artist": row.artist,
          className: "ui:font-medium",
        })}
      />,
    );
    const row = screen.getByTestId("show-2");
    expect(row.tagName).toBe("TR");
    expect(row.getAttribute("data-artist")).toBe("Córdoba · Quality Espacio");
    expect(row.className).toContain("ui:font-medium");
    expect(row.textContent).toContain("Córdoba");
  });

  it("keeps the table's role, tabIndex, selection state and row click", () => {
    const onRowClick = vi.fn();
    const onClick = vi.fn();
    render(
      <DataTable<Row, unknown>
        columns={columns}
        data={data}
        emptyLabel="Sin resultados"
        getRowId={(r) => r.id}
        onRowClick={onRowClick}
        rowSelection
        selectedRowIds={["1"]}
        getRowProps={(_, rowId) => ({ "data-testid": `show-${rowId}`, role: "row", tabIndex: -1, onClick })}
      />,
    );
    const row = screen.getByTestId("show-1");
    expect(row.getAttribute("role")).toBe("button");
    expect(row.tabIndex).toBe(0);
    expect(row.getAttribute("data-state")).toBe("selected");
    fireEvent.click(row);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onRowClick).toHaveBeenCalledWith("1", data[0], expect.anything());
  });

  it("leaves rows untouched without the prop", () => {
    const { container } = render(
      <DataTable<Row, unknown> columns={columns} data={data} emptyLabel="Sin resultados" />,
    );
    const row = container.querySelector("tbody tr")!;
    expect(row.hasAttribute("role")).toBe(false);
    expect(row.hasAttribute("tabindex")).toBe(false);
    expect(row.getAttribute("class")).toBe(
      container.querySelectorAll("tbody tr")[1].getAttribute("class"),
    );
  });
});
