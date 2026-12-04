import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Markdown } from "./Markdown";

describe("Markdown", () => {
  it("renders GFM with the suite styles", () => {
    const { container } = render(
      <Markdown>{"# Título\n\nTexto con **negrita**.\n\n| A | B |\n| - | - |\n| 1 | 2 |"}</Markdown>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Título" })).toBeTruthy();
    expect(container.querySelector("strong")?.textContent).toBe("negrita");
    expect(container.querySelector("table")).toBeTruthy();
  });

  it("opens links in a new tab without leaking the opener", () => {
    render(<Markdown>{"[Live](https://malbeclive.com)"}</Markdown>);
    const link = screen.getByRole("link", { name: "Live" });
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("drops dangerous URLs and never renders raw HTML", () => {
    const { container } = render(<Markdown>{"[x](javascript:alert(1))\n\n<b>raw</b>"}</Markdown>);
    expect(container.querySelector("a[href^='javascript']")).toBeNull();
    expect(container.querySelector("b")).toBeNull();
  });

  it("offers an embedded image as a link instead of loading it", () => {
    const { container } = render(<Markdown>{"![logo](https://example.com/logo.png)"}</Markdown>);
    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByRole("link", { name: "logo" }).getAttribute("href")).toBe("https://example.com/logo.png");
  });

  it("keeps single line breaks with softBreaks, as in a chat message", () => {
    const { container } = render(<Markdown softBreaks>{"uno\ndos"}</Markdown>);
    expect(container.querySelectorAll("br")).toHaveLength(1);
  });

  it('size="sm" flattens headings to the body size for messages', () => {
    render(<Markdown size="sm">{"# Grande"}</Markdown>);
    expect(screen.getByRole("heading", { name: "Grande" }).className).toContain("ui:text-[13px]");
  });
});
