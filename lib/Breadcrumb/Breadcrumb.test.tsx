import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Breadcrumb } from "./Breadcrumb";
import { breadcrumbPageVariants } from "./breadcrumb-variants";

const trail = (page: React.ReactNode) =>
  render(
    <Breadcrumb>
      <Breadcrumb.List>
        <Breadcrumb.Item>
          <Breadcrumb.Link href="/uso">Resumen</Breadcrumb.Link>
        </Breadcrumb.Item>
        <Breadcrumb.Separator />
        <Breadcrumb.Item>{page}</Breadcrumb.Item>
      </Breadcrumb.List>
    </Breadcrumb>,
  );

describe("Breadcrumb.Page", () => {
  it("by default is a span standing in for a disabled link to the current page", () => {
    trail(<Breadcrumb.Page>Personas</Breadcrumb.Page>);
    const page = screen.getByText("Personas");
    expect(page.tagName).toBe("SPAN");
    expect(page.getAttribute("role")).toBe("link");
    expect(page.getAttribute("aria-disabled")).toBe("true");
    expect(page.getAttribute("aria-current")).toBe("page");
  });

  it("asChild renders the page's h1 as the current crumb, keeping the heading role", () => {
    trail(
      <Breadcrumb.Page asChild>
        <h1 className="ui:text-h4">Personas</h1>
      </Breadcrumb.Page>,
    );
    const heading = screen.getByRole("heading", { level: 1, name: "Personas" });
    expect(heading.getAttribute("aria-current")).toBe("page");
    expect(heading.getAttribute("role")).toBeNull();
    expect(heading.getAttribute("aria-disabled")).toBeNull();
    expect(heading.getAttribute("data-slot")).toBe("breadcrumb-page");
    const classes = heading.className.split(/\s+/);
    expect(classes).toEqual(expect.arrayContaining([...breadcrumbPageVariants().split(" "), "ui:text-h4"]));
  });
});
