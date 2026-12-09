import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import * as api from "../main";
import { Tabs } from "./Tabs";
import { tabsTriggerVariants } from "./tabs-variants";

const classes = (el: HTMLElement) => el.className.split(/\s+/);

describe("tab look for nav links (tabsTriggerVariants link option)", () => {
  it("the barrel exports the list and trigger class helpers", () => {
    expect(api.tabsTriggerVariants).toBe(tabsTriggerVariants);
    expect(typeof api.tabsListVariants).toBe("function");
  });

  it("Tabs.Trigger keeps its classes: no aria-current selector without link", () => {
    for (const variant of ["segmented", "underline", "opacity"] as const) {
      expect(tabsTriggerVariants({ variant })).toBe(tabsTriggerVariants({ variant, link: false }));
      expect(tabsTriggerVariants({ variant })).not.toContain("aria-[current=page]");
    }
    render(
      <Tabs variant="opacity" defaultValue="a">
        <Tabs.List>
          <Tabs.Trigger value="a">A</Tabs.Trigger>
        </Tabs.List>
      </Tabs>,
    );
    expect(screen.getByRole("tab").className).not.toContain("aria-[current=page]");
  });

  it("link: true paints the active tab on aria-current=page (opacity)", () => {
    render(
      <nav>
        <a href="/a" aria-current="page" className={tabsTriggerVariants({ variant: "opacity", link: true })}>
          Datos
        </a>
      </nav>,
    );
    const link = screen.getByRole("link", { name: "Datos" });
    expect(link.getAttribute("aria-current")).toBe("page");
    expect(classes(link)).toEqual(
      expect.arrayContaining(["ui:opacity-40", "ui:data-[state=active]:opacity-100", "ui:aria-[current=page]:opacity-100"]),
    );
  });

  it("link: true on the segmented variant raises the active chip on aria-current=page", () => {
    const segmented = tabsTriggerVariants({ variant: "segmented", link: true }).split(/\s+/);
    expect(segmented).toEqual(
      expect.arrayContaining([
        "ui:aria-[current=page]:bg-background-100",
        "ui:aria-[current=page]:shadow-[0_1px_3px_0_rgba(0,0,0,0.05)]",
      ]),
    );
  });
});
