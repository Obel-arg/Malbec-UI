"use client";

import * as React from "react";
import { Popover, type PopoverContentProps, type PopoverTriggerProps } from "../Popover/Popover";

/** Opens fast enough to feel like hover, late enough to ignore a pointer just passing by. */
const DEFAULT_OPEN_DELAY = 80;
/** Time to move the pointer from the trigger to the card without it closing. */
const DEFAULT_CLOSE_DELAY = 150;

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** How the card is open: by hover/focus (follows the pointer) or pinned (click / keyboard). */
type OpenMode = "hover" | "pinned";

interface HoverCardContextValue {
  open: boolean;
  /** Pointer or focus entered (`true`) or left (`false`) the trigger or the card. */
  schedule: (next: boolean) => void;
  cancel: () => void;
  trigger: {
    pointerDown: () => void;
    focus: () => void;
    blur: (next: Node | null) => void;
    click: (event: React.MouseEvent) => void;
  };
  content: {
    ref: (node: HTMLDivElement | null) => void;
    openAutoFocus: (event: Event) => void;
    closeAutoFocus: (event: Event) => void;
  };
}

const HoverCardContext = React.createContext<HoverCardContextValue | null>(null);

function useHoverCard(part: string) {
  const ctx = React.useContext(HoverCardContext);
  if (!ctx) throw new Error(`HoverCard.${part} must be used inside <HoverCard>`);
  return ctx;
}

export interface HoverCardProps {
  children?: React.ReactNode;
  /** Controlled open state. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** ms from pointer enter / focus to open. Default 80. */
  openDelay?: number;
  /** ms from pointer leave / blur to close; entering the card in between keeps it open. Default 150. */
  closeDelay?: number;
}

/**
 * A popover that opens on hover or focus and stays open while the pointer is over the trigger or
 * the card. Unlike `Tooltip`, the card admits links and other interactive content. A click (or
 * Enter / Space) pins it open and moves focus into it, as a regular `Popover`.
 */
function HoverCardRoot({
  children,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  openDelay = DEFAULT_OPEN_DELAY,
  closeDelay = DEFAULT_CLOSE_DELAY,
}: HoverCardProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen);
  const open = openProp ?? uncontrolled;
  /** How the card was last opened (kept after closing, for the close auto-focus). */
  const mode = React.useRef<OpenMode | null>(defaultOpen ? "pinned" : null);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const contentNode = React.useRef<HTMLDivElement | null>(null);
  /** The next focus on the trigger must not open the card (a pointer press, focus coming back). */
  const skipFocusOpen = React.useRef(false);

  React.useEffect(() => () => clearTimeout(timer.current), []);

  const setOpen = (next: boolean) => {
    if (openProp === undefined) setUncontrolled(next);
    onOpenChange?.(next);
  };

  const cancel = () => clearTimeout(timer.current);

  const schedule = (next: boolean) => {
    // Pinned by a click: the pointer doesn't close it (Escape or an outside click do).
    if (open && mode.current === "pinned") return;
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => {
        if (next === open) return;
        if (next) mode.current = "hover";
        setOpen(next);
      },
      next ? openDelay : closeDelay,
    );
  };

  const onPopoverOpenChange = (next: boolean) => {
    clearTimeout(timer.current);
    // Opened by Radix itself = a click or the keyboard on the trigger.
    if (next) mode.current = "pinned";
    setOpen(next);
  };

  const value: HoverCardContextValue = {
    open,
    schedule,
    cancel,
    trigger: {
      pointerDown: () => {
        // A pointer press focuses the trigger too: that focus must not open the card on its own.
        skipFocusOpen.current = true;
      },
      focus: () => {
        if (!skipFocusOpen.current) schedule(true);
        skipFocusOpen.current = false;
      },
      blur: (next) => {
        skipFocusOpen.current = false;
        if (!next || !contentNode.current?.contains(next)) schedule(false);
      },
      click: (event) => {
        if (!open || mode.current !== "hover") return;
        // Skip Radix' toggle: the open card stays, now pinned, with focus inside.
        event.preventDefault();
        clearTimeout(timer.current);
        mode.current = "pinned";
        const target = contentNode.current?.querySelector<HTMLElement>(FOCUSABLE) ?? contentNode.current;
        target?.focus();
      },
    },
    content: {
      ref: (node) => {
        contentNode.current = node;
      },
      // Opened by hover or focus, it behaves like a tooltip: it doesn't take focus nor give it back.
      openAutoFocus: (event) => {
        if (mode.current === "hover") event.preventDefault();
      },
      closeAutoFocus: (event) => {
        if (mode.current === "hover") event.preventDefault();
        // Pinned, focus goes back to the trigger: that focus must not reopen the card.
        else skipFocusOpen.current = true;
      },
    },
  };

  return (
    <HoverCardContext.Provider value={value}>
      <Popover open={open} onOpenChange={onPopoverOpenChange}>
        {children}
      </Popover>
    </HoverCardContext.Provider>
  );
}

const isTouch = (event: React.PointerEvent) => event.pointerType === "touch";

export type HoverCardTriggerProps = PopoverTriggerProps;

const HoverCardTrigger = React.forwardRef<HTMLButtonElement, HoverCardTriggerProps>(
  function HoverCardTrigger(
    { onPointerEnter, onPointerLeave, onPointerDown, onFocus, onBlur, onClick, ...rest },
    ref,
  ) {
    const { schedule, trigger } = useHoverCard("Trigger");
    return (
      <Popover.Trigger
        ref={ref}
        data-slot="hover-card-trigger"
        onPointerEnter={(event) => {
          onPointerEnter?.(event);
          if (!isTouch(event)) schedule(true);
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          if (!isTouch(event)) schedule(false);
        }}
        onPointerDown={(event) => {
          onPointerDown?.(event);
          trigger.pointerDown();
        }}
        onFocus={(event) => {
          onFocus?.(event);
          trigger.focus();
        }}
        onBlur={(event) => {
          onBlur?.(event);
          trigger.blur(event.relatedTarget as Node | null);
        }}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) trigger.click(event);
        }}
        {...rest}
      />
    );
  },
);
HoverCardTrigger.displayName = "HoverCard.Trigger";

export type HoverCardContentProps = PopoverContentProps;

const HoverCardContent = React.forwardRef<HTMLDivElement, HoverCardContentProps>(
  function HoverCardContent(
    { onPointerEnter, onPointerLeave, onFocus, onBlur, onOpenAutoFocus, onCloseAutoFocus, ...rest },
    forwardedRef,
  ) {
    const { schedule, cancel, content } = useHoverCard("Content");
    return (
      <Popover.Content
        ref={(node) => {
          content.ref(node);
          if (typeof forwardedRef === "function") forwardedRef(node);
          else if (forwardedRef) forwardedRef.current = node;
        }}
        data-slot="hover-card-content"
        onPointerEnter={(event) => {
          onPointerEnter?.(event);
          if (!isTouch(event)) cancel();
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          if (!isTouch(event)) schedule(false);
        }}
        onFocus={(event) => {
          onFocus?.(event);
          cancel();
        }}
        onBlur={(event) => {
          onBlur?.(event);
          const next = event.relatedTarget as Node | null;
          if (next && !event.currentTarget.contains(next)) schedule(false);
        }}
        onOpenAutoFocus={(event) => {
          onOpenAutoFocus?.(event);
          content.openAutoFocus(event);
        }}
        onCloseAutoFocus={(event) => {
          onCloseAutoFocus?.(event);
          content.closeAutoFocus(event);
        }}
        {...rest}
      />
    );
  },
);
HoverCardContent.displayName = "HoverCard.Content";

type HoverCardComponent = typeof HoverCardRoot & {
  Trigger: typeof HoverCardTrigger;
  Content: typeof HoverCardContent;
};

export const HoverCard = HoverCardRoot as HoverCardComponent;
HoverCard.Trigger = HoverCardTrigger;
HoverCard.Content = HoverCardContent;
