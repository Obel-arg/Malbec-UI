import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HoverCard } from "./HoverCard";

const card = () => document.querySelector<HTMLElement>('[data-slot="hover-card-content"]');

function renderCard() {
  render(
    <HoverCard openDelay={80} closeDelay={150}>
      <HoverCard.Trigger>3 personas</HoverCard.Trigger>
      <HoverCard.Content>
        <a href="/people/ana">Ana</a>
      </HoverCard.Content>
    </HoverCard>,
  );
  return screen.getByRole("button", { name: "3 personas" });
}

const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

describe("HoverCard", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("opens on hover after the open delay, on the Popover surface", () => {
    const trigger = renderCard();
    fireEvent.pointerEnter(trigger, { pointerType: "mouse" });
    wait(79);
    expect(card()).toBeNull();
    wait(1);
    expect(card()).not.toBeNull();
    expect(card()!.className).toContain("ui:border-background-300");
    // Opened by hover it doesn't take the focus.
    expect(document.activeElement).not.toBe(screen.getByRole("link", { name: "Ana" }));
  });

  it("closes on leave after the close delay, and stays open while the pointer is on the card", () => {
    const trigger = renderCard();
    fireEvent.pointerEnter(trigger, { pointerType: "mouse" });
    wait(80);
    fireEvent.pointerLeave(trigger, { pointerType: "mouse" });
    wait(100);
    fireEvent.pointerEnter(card()!, { pointerType: "mouse" });
    wait(500);
    expect(card()).not.toBeNull();
    fireEvent.pointerLeave(card()!, { pointerType: "mouse" });
    wait(149);
    expect(card()).not.toBeNull();
    wait(1);
    expect(card()).toBeNull();
  });

  it("opens on keyboard focus and closes when focus leaves", () => {
    const trigger = renderCard();
    act(() => trigger.focus());
    wait(80);
    expect(card()).not.toBeNull();
    act(() => trigger.blur());
    wait(150);
    expect(card()).toBeNull();
  });

  it("admits a link: clicking the trigger pins the card and focuses the link, which is clickable", () => {
    const trigger = renderCard();
    fireEvent.pointerEnter(trigger, { pointerType: "mouse" });
    wait(80);
    fireEvent.click(trigger);
    const link = screen.getByRole("link", { name: "Ana" });
    expect(document.activeElement).toBe(link);
    // Pinned: leaving with the pointer doesn't close it.
    fireEvent.pointerLeave(trigger, { pointerType: "mouse" });
    wait(500);
    expect(card()).not.toBeNull();
    const onClick = vi.fn((event: MouseEvent) => event.preventDefault());
    link.addEventListener("click", onClick);
    fireEvent.click(link);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("a click opens it pinned; Escape closes it and the focus coming back doesn't reopen it", () => {
    const trigger = renderCard();
    fireEvent.pointerDown(trigger);
    act(() => trigger.focus());
    fireEvent.click(trigger);
    expect(card()).not.toBeNull();
    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    wait(500);
    expect(card()).toBeNull();
  });

  it("ignores touch hover (a tap opens it as a popover)", () => {
    const trigger = renderCard();
    fireEvent.pointerEnter(trigger, { pointerType: "touch" });
    wait(500);
    expect(card()).toBeNull();
  });
});
