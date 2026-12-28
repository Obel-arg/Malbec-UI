import { act, fireEvent, render, screen } from "@testing-library/react";
import type * as React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MalbecLabelsProvider } from "../i18n/MalbecLabelsProvider";
import { LOCKUP_TICK_MS, ProductLockup } from "./ProductLockup";
import { MALBEC_PRODUCTS } from "./products";
import { ShareChip } from "./ShareChip";
import {
  SHARE_LINKED_HOLD_MS,
  SHARE_STEP_REVEAL_MS,
  ShareDialog,
  type ShareDialogPhase,
  type ShareDialogProps,
} from "./ShareDialog";
import { ShareShopWindow } from "./ShareShopWindow";

const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));
/** Each step schedules the next one on its render, so reveal them one act at a time. */
const reveal = (count: number) => {
  for (let i = 0; i < count; i += 1) wait(SHARE_STEP_REVEAL_MS);
};
const button = (name: string) => screen.getByRole<HTMLButtonElement>("button", { name });
const steps = () => Array.from(document.querySelectorAll('[data-slot="share-step"]')).map((el) => el.getAttribute("data-state"));
const lockupState = () => document.querySelector('[data-slot="share-dialog"] [data-slot="product-lockup"]')!.getAttribute("data-state");

const PHASES: ShareDialogPhase[] = [
  {
    key: "ticketing",
    steps: [
      { key: "linked", label: "Artista vinculado", status: "ok" },
      { key: "agency", label: "Agencia encontrada", status: "skipped" },
      { key: "shared", label: "Venta compartida", status: "ok" },
    ],
  },
];

function renderDialog(props: Partial<ShareDialogProps> = {}) {
  const onOpenChange = vi.fn();
  const onShare = vi.fn();
  const base: ShareDialogProps = {
    open: true,
    onOpenChange,
    from: "live",
    to: "booking",
    title: "¿Compartir la venta con la agencia?",
    subtitle: (
      <>
        La venta se comparte con <ShareDialog.Highlight>Malbec Booking</ShareDialog.Highlight>
      </>
    ),
    stage: "offer",
    onShare,
    ...props,
  };
  const view = render(
    <MalbecLabelsProvider locale="es">
      <ShareDialog {...base} />
    </MalbecLabelsProvider>,
  );
  const rerender = (next: Partial<ShareDialogProps>) =>
    view.rerender(
      <MalbecLabelsProvider locale="es">
        <ShareDialog {...base} {...next} />
      </MalbecLabelsProvider>,
    );
  return { onOpenChange, onShare, rerender };
}

describe("ShareDialog", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("is a dialog named by its title, with both products in the lockup", () => {
    renderDialog();
    const dialog = screen.getByRole("dialog", { name: "¿Compartir la venta con la agencia?" });
    expect(dialog.getAttribute("data-slot")).toBe("share-dialog");
    expect(screen.getByRole("img", { name: "Malbec Live" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "Malbec Booking" })).toBeTruthy();
    // The hand-drawn circle takes the destination's colour.
    const highlight = document.querySelector<SVGElement>('[data-slot="share-highlight"]')!;
    expect(highlight.style.color).toBe("var(--color-malbec-product-booking)");
  });

  it("closes the oval around the punctuation that follows, with air before the previous word", () => {
    // Decided on 28/12/2026: «…en <u>Malbec Booking</u>.» keeps the period inside the oval, as in Live, but the
    // oval no longer touches the previous word. The right overhang is given back in full (the period
    // slips under it); on the left only part of it, so the stroke clears «con».
    renderDialog();
    const wrapper = document.querySelector('[data-slot="share-highlight"]')!.parentElement!;
    expect(wrapper.className).toContain("ui:-mr-[0.75em]");
    expect(wrapper.className).toContain("ui:-ml-[0.15em]");
    expect(wrapper.className).not.toContain("ui:-mx-");
  });

  it("enables sharing only once the data is reviewed and the destination is ready", () => {
    const { onShare, rerender } = renderDialog({ ready: false });
    expect(button("Sí, compartir").disabled).toBe(true);
    fireEvent.click(screen.getByRole("checkbox", { name: "Revisé los datos que voy a compartir" }));
    expect(button("Sí, compartir").disabled).toBe(true);
    rerender({ ready: true });
    expect(button("Sí, compartir").disabled).toBe(false);
    fireEvent.click(button("Sí, compartir"));
    expect(onShare).toHaveBeenCalledTimes(1);
  });

  it("without review the main button only waits for `ready`, and its label can be overridden", () => {
    renderDialog({ review: false, shareLabel: "Invitar y compartir" });
    expect(screen.queryByRole("checkbox")).toBeNull();
    expect(button("Invitar y compartir").disabled).toBe(false);
  });

  it("dismisses with «En otro momento» and Escape, but never on an outside click", () => {
    const onLater = vi.fn();
    renderDialog({ onLater });
    fireEvent.pointerDown(document.body);
    expect(onLater).not.toHaveBeenCalled();
    fireEvent.click(button("En otro momento"));
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onLater).toHaveBeenCalledTimes(2);
  });

  it("shows every step pending until the answer arrives, then reveals them one by one", () => {
    const { rerender } = renderDialog({ stage: "progress", phases: PHASES, resolved: false });
    expect(steps()).toEqual(["pending", "pending", "pending"]);
    rerender({ resolved: true });
    expect(steps()).toEqual(["running", "pending", "pending"]);
    reveal(1);
    expect(steps()).toEqual(["ok", "running", "pending"]);
    reveal(2);
    expect(steps()).toEqual(["ok", "skipped", "ok"]);
  });

  it("can't be closed halfway through the steps", () => {
    const { onOpenChange } = renderDialog({ stage: "progress", phases: PHASES, resolved: true });
    expect(button("Listo").disabled).toBe(true);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onOpenChange).not.toHaveBeenCalled();
    reveal(3);
    expect(button("Listo").disabled).toBe(false);
    fireEvent.click(button("Listo"));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("links the lockup when everything went through, tells the tick and closes on its own", () => {
    const onLinked = vi.fn();
    const { onOpenChange } = renderDialog({ stage: "progress", phases: PHASES, resolved: true, autoClose: true, onLinked });
    reveal(3);
    expect(lockupState()).toBe("linked");
    expect(document.querySelectorAll('[data-slot="share-collapse"][data-collapsed]')).toHaveLength(2);
    wait(LOCKUP_TICK_MS - 1);
    expect(onLinked).not.toHaveBeenCalled();
    wait(1);
    expect(onLinked).toHaveBeenCalledTimes(1);
    expect(onOpenChange).not.toHaveBeenCalled();
    wait(SHARE_LINKED_HOLD_MS - LOCKUP_TICK_MS);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("with a failed step it doesn't link, shows the message and offers to retry", () => {
    const onRetry = vi.fn();
    const failed: ShareDialogPhase[] = [
      { key: "ticketing", steps: [PHASES[0]!.steps[0]!, { key: "shared", label: "Venta compartida", status: "failed", message: "La agencia no respondió." }] },
    ];
    const { onOpenChange } = renderDialog({ stage: "progress", phases: failed, resolved: true, autoClose: true, onRetry });
    reveal(2);
    expect(lockupState()).toBe("idle");
    expect(screen.getByText("La agencia no respondió.")).toBeTruthy();
    expect(button("Cerrar").disabled).toBe(false);
    fireEvent.click(button("Reintentar"));
    expect(onRetry).toHaveBeenCalledTimes(1);
    wait(SHARE_LINKED_HOLD_MS);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("`succeeded={false}` overrides steps that all look fine (the request itself failed)", () => {
    renderDialog({ stage: "progress", phases: PHASES, resolved: true, succeeded: false, autoClose: true });
    reveal(3);
    expect(lockupState()).toBe("idle");
    expect(button("Cerrar")).toBeTruthy();
  });

  it("starts the reveal over on a retry", () => {
    const { rerender } = renderDialog({ stage: "progress", phases: PHASES, resolved: true });
    reveal(3);
    rerender({ resolved: false });
    expect(steps()).toEqual(["pending", "pending", "pending"]);
    rerender({ resolved: true });
    expect(steps()).toEqual(["running", "pending", "pending"]);
  });
});

describe("ProductLockup", () => {
  it.each(MALBEC_PRODUCTS.flatMap((from) => MALBEC_PRODUCTS.filter((to) => to !== from).map((to) => [from, to] as const)))(
    "draws %s → %s from the product tokens",
    (from, to) => {
      const { container } = render(<ProductLockup from={from} to={to} />);
      const lockup = container.querySelector<HTMLElement>('[data-slot="product-lockup"]')!;
      expect(lockup.style.getPropertyValue("--malbec-share-from")).toBe(`var(--color-malbec-product-${from})`);
      expect(lockup.style.getPropertyValue("--malbec-share-to-hue")).toBe(`var(--color-malbec-product-${to}-hue)`);
      const icons = Array.from(container.querySelectorAll('[data-slot="product-icon"]')).map((el) => el.getAttribute("data-product"));
      expect(icons).toEqual([from, to]);
    },
  );

  it("keeps small sizes idle: the linked drawing needs the full arc (40px+)", () => {
    const { container } = render(<ProductLockup from="records" to="artist" size={26} state="settled" />);
    expect(container.querySelector('[data-slot="product-lockup"]')!.getAttribute("data-state")).toBe("idle");
    expect(container.querySelector('[data-slot="product-lockup-stamp"]')).toBeNull();
  });

  it("gives each instance its own gradient ids", () => {
    const { container } = render(
      <>
        <ProductLockup from="live" to="artist" state="settled" />
        <ProductLockup from="live" to="booking" state="settled" />
      </>,
    );
    const ids = Array.from(container.querySelectorAll("linearGradient")).map((el) => el.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("ShareShopWindow", () => {
  it("offers with an idle lockup and is a button only with onClick", () => {
    const onClick = vi.fn();
    const { container, rerender } = render(<ShareShopWindow from="publishing" to="artist" state="offer" label="Compartir con Malbec Artist" onClick={onClick} />);
    fireEvent.click(screen.getByRole("button", { name: /Compartir con Malbec Artist/ }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(container.querySelector('[data-slot="product-lockup"]')!.getAttribute("data-state")).toBe("idle");
    rerender(<ShareShopWindow from="publishing" to="artist" state="shared" label="Compartido con Management Sur" detail="El 12/12/2026" />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(container.querySelector('[data-slot="product-lockup"]')!.getAttribute("data-state")).toBe("settled");
    expect(screen.getByText("El 12/12/2026")).toBeTruthy();
  });

  it("stretched by its container, grows the band and keeps the footer at the bottom", () => {
    // A <button> centres its content vertically: stretched in a grid row, it left a strip of the band
    // showing under the footer. As a column, the band takes the extra height instead.
    const { container } = render(<ShareShopWindow from="live" to="artist" state="offer" label="Compartir" onClick={() => {}} />);
    const root = container.querySelector('[data-slot="share-shop-window"]')!;
    expect(root.className).toContain("ui:flex-col");
    expect(root.firstElementChild!.className).toContain("ui:flex-1");
  });
});

describe("ShareChip", () => {
  const renderEs = (ui: React.ReactElement) => render(<MalbecLabelsProvider locale="es">{ui}</MalbecLabelsProvider>);

  it("says the direction to screen readers and paints the grape with the product", () => {
    const { container } = renderEs(<ShareChip product="booking" direction="received" label="Booking" />);
    const chip = container.querySelector<HTMLElement>('[data-slot="share-chip"]')!;
    expect(chip.getAttribute("aria-label")).toBe("Booking, compartido con vos · Malbec Booking");
    expect(chip.getAttribute("data-direction")).toBe("received");
    expect(chip.querySelector<SVGElement>("svg")!.style.color).toBe("var(--color-malbec-product-booking)");
  });

  it("sent points out, and quiet greys the chip", () => {
    const { container } = renderEs(<ShareChip product="artist" direction="sent" label="Management Sur" quiet />);
    const chip = container.querySelector<HTMLElement>('[data-slot="share-chip"]')!;
    expect(chip.getAttribute("aria-label")).toContain("compartido por vos");
    expect(chip.className).toContain("ui:opacity-55");
    expect(chip.querySelector<SVGElement>("svg")!.style.color).toBe("var(--color-malbec-muted-text)");
  });
});
