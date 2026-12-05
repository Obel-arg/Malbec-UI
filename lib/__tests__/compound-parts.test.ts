import { describe, expect, it } from "vitest";
import * as api from "../main";

// A Server Component can't read `Table.Row` off a client reference, so every compound part is
// also exported by name. The named export must be the very same component as the member.
const PARTS = {
  Alert: { Icon: "AlertIcon", Title: "AlertTitle", Description: "AlertDescription", Action: "AlertAction" },
  Breadcrumb: {
    List: "BreadcrumbList",
    Item: "BreadcrumbItem",
    Link: "BreadcrumbLink",
    Page: "BreadcrumbPage",
    Separator: "BreadcrumbSeparator",
    Ellipsis: "BreadcrumbEllipsis",
  },
  Table: {
    Header: "TableHeader",
    Body: "TableBody",
    Footer: "TableFooter",
    Row: "TableRow",
    Head: "TableHead",
    SortableHead: "TableSortableHead",
    Cell: "TableCell",
    Caption: "TableCaption",
  },
  DataCard: { Frame: "DataCardFrame", Block: "DataCardBlock", Title: "DataCardTitle" },
} as const;

const exported = api as unknown as Record<string, Record<string, unknown> | undefined>;

describe("compound parts exported by name", () => {
  const cases = Object.entries(PARTS).flatMap(([root, parts]) =>
    Object.entries(parts).map(([member, name]) => [root, member, name] as const),
  );

  it.each(cases)("%s.%s === %s", (root, member, name) => {
    expect(exported[name]).toBeDefined();
    expect(exported[name]).toBe(exported[root]?.[member]);
  });
});
