import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "./DataTable";

type Row = { id: string; artist: string; amount: number };
const columns: ColumnDef<Row, unknown>[] = [
  { accessorKey: "artist", header: "Artist" },
  { accessorKey: "amount", header: "Amount", meta: { tdClassName: "ui:text-right" } },
];
const data: Row[] = [{ id: "1", artist: "Rosario · Metropolitano", amount: 1200 }];

const skeletonRows = (container: HTMLElement) =>
  container.querySelectorAll('tbody tr[data-slot="data-table-skeleton-row"]');

describe("DataTable loading", () => {
  it("renders 5 skeleton rows with one skeleton per visible column and sets aria-busy", () => {
    const { container } = render(
      <DataTable<Row, unknown> columns={columns} data={[]} emptyLabel="Sin resultados" loading />,
    );
    const rows = skeletonRows(container);
    expect(rows).toHaveLength(5);
    rows.forEach((row) => {
      expect(row.querySelectorAll("td")).toHaveLength(2);
      expect(row.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(2);
    });
    expect(container.querySelector("table")!.getAttribute("aria-busy")).toBe("true");
    expect(screen.queryByText("Sin resultados")).toBeNull();
  });

  it("hides the data while loading and keeps the column cell classes", () => {
    const { container } = render(
      <DataTable<Row, unknown> columns={columns} data={data} emptyLabel="Sin resultados" loading />,
    );
    expect(screen.queryByText("Rosario · Metropolitano")).toBeNull();
    expect(skeletonRows(container)[0].querySelectorAll("td")[1].className).toContain("ui:text-right");
  });

  it("uses skeletonCount and counts the selection column", () => {
    const { container } = render(
      <DataTable<Row, unknown>
        columns={columns}
        data={[]}
        emptyLabel="Sin resultados"
        loading
        skeletonCount={2}
        rowSelection
      />,
    );
    const rows = skeletonRows(container);
    expect(rows).toHaveLength(2);
    expect(rows[0].querySelectorAll("td")).toHaveLength(3);
  });

  it("renders rows and no aria-busy without the prop", () => {
    const { container } = render(
      <DataTable<Row, unknown> columns={columns} data={data} emptyLabel="Sin resultados" />,
    );
    expect(screen.getByText("Rosario · Metropolitano")).toBeTruthy();
    expect(skeletonRows(container)).toHaveLength(0);
    expect(container.querySelector("table")!.hasAttribute("aria-busy")).toBe(false);
  });
});
