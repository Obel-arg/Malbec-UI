import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Alert } from "./Alert";

const classes = (el: Element) => el.className.split(/\s+/);
const description = () => document.querySelector('[data-slot="alert-description"]')!;

describe('Alert layout="inline"', () => {
  it("by default the description stays on the second row, under the title", () => {
    render(
      <Alert>
        <Alert.Title>Title</Alert.Title>
        <Alert.Description>Message</Alert.Description>
      </Alert>,
    );
    expect(classes(description())).toContain("ui:row-start-2");
    expect(classes(description())).not.toContain("ui:row-start-1");
    expect(screen.getByRole("alert").hasAttribute("data-layout")).toBe(false);
  });

  it("puts the description on the first row, next to the icon and the action", () => {
    render(
      <Alert variant="destructive" layout="inline">
        <Alert.Icon>
          <svg />
        </Alert.Icon>
        <Alert.Description>Couldn't load this section.</Alert.Description>
        <Alert.Action>
          <button type="button">Retry</button>
        </Alert.Action>
      </Alert>,
    );
    const cls = classes(description());
    expect(cls).toContain("ui:row-start-1");
    expect(cls).not.toContain("ui:row-start-2");
    expect(cls).toContain("ui:col-start-2");
    expect(screen.getByRole("alert").getAttribute("data-layout")).toBe("inline");
  });

  it("an app's className still wins over the layout", () => {
    render(
      <Alert layout="inline">
        <Alert.Description className="ui:row-start-3">Message</Alert.Description>
      </Alert>,
    );
    expect(classes(description())).toContain("ui:row-start-3");
    expect(classes(description())).not.toContain("ui:row-start-1");
  });
});
