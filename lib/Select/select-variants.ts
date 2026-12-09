import { cva } from "class-variance-authority";
import { popoverSurfaceTransitionMotionClasses } from "../Popover/popover-variants";

export const selectTriggerVariants = cva(
  [
  "malbec-font-sans",
  "ui:flex ui:h-10 ui:w-full ui:items-center ui:justify-between ui:rounded-md",
  // Radix drops className on Select.Value, so its layout is set from here. Plain text is
  // a block so the ellipsis renders (it can't on a flex container's anonymous text item);
  // :where() keeps it at (0,1,0) so apps override it with a plain class. A value with
  // element children (icon + text) keeps its flex row.
  "ui:[&>:where([data-slot=select-value])]:block ui:[&>:where([data-slot=select-value])]:min-w-0 ui:[&>:where([data-slot=select-value])]:truncate",
  "ui:[&>[data-slot=select-value]:has(>*)]:flex",
  "ui:bg-background-100 ui:px-3 ui:py-1.5 ui:text-sm ui:font-normal ui:leading-tight ui:tracking-[-0.42px] ui:text-text-default",
  "ui:border ui:border-solid ui:border-malbec-field-border",
  "ui:outline-none ui:transition-[opacity,box-shadow]",
  "ui:focus-visible:ring-1 ui:focus-visible:ring-background-300",
  // Keep the ring visible while the popover is open, since Radix moves focus
  // into the listbox and the trigger no longer matches `:focus-visible`.
  "ui:aria-expanded:ring-1 ui:aria-expanded:ring-background-300",
  "ui:aria-invalid:focus-visible:ring-0",
  "ui:aria-invalid:aria-expanded:ring-0",
  "ui:cursor-pointer",
  "ui:disabled:cursor-not-allowed",
  "ui:disabled:pointer-events-none ui:disabled:opacity-50",
  "ui:data-placeholder:text-text-default/70",
  /** Invalid state — set by callers via `aria-invalid` on the trigger. */
  "ui:aria-invalid:outline-1",
  "ui:aria-invalid:outline-solid",
  "ui:aria-invalid:outline-destructive",
  "ui:aria-invalid:outline-offset-0",
  ],
  {
    variants: {
      variant: {
        default: "",
        /** Inline inside text or a table cell: no box. The focus ring stays. */
        bare: "ui:h-auto ui:rounded-none ui:border-0 ui:bg-transparent ui:p-0",
        /**
         * Light trigger for inline filters ("Tenant  Acme ▾"): no field box, sized to its content,
         * with `Button` ghost's grey on hover and while open instead of the open ring.
         */
        ghost: [
          "ui:h-9 ui:w-auto ui:justify-start ui:gap-1.5 ui:rounded-[8px] ui:border-0 ui:bg-transparent ui:px-2.5 ui:py-0 ui:text-[13px]",
          "ui:hover:bg-background-200 ui:active:bg-background-300",
          "ui:aria-expanded:ring-0 ui:aria-expanded:bg-background-200",
        ],
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export type SelectTriggerVariant = "default" | "bare" | "ghost";

export const selectContentVariants = cva([
  "malbec-font-sans",
  /** Above modal overlays (`Dialog` / `Sheet` use `z-50`). */
  "ui:z-(--ui-z-floating) ui:max-h-64 ui:overflow-y-auto ui:overflow-x-hidden",
  "ui:rounded-md ui:border ui:border-background-300 ui:bg-background-100 ui:p-1 ui:dark:bg-background-200",
  /** Popper mode maps this to `--radix-popper-transform-origin`; item-aligned falls back if unset. */
  "ui:origin-(--radix-select-content-transform-origin)",
  ...popoverSurfaceTransitionMotionClasses,
]);

/** Popper content: Radix exposes `--radix-select-trigger-width` so the list matches the trigger. */
export const selectPopperWidthVariants = cva(
  "ui:w-(--radix-select-trigger-width) ui:min-w-(--radix-select-trigger-width) ui:max-w-(--radix-select-trigger-width)",
);

export const selectViewportVariants = cva("ui:p-0");

export const selectItemVariants = cva([
  "ui:relative ui:flex ui:w-full ui:cursor-pointer ui:select-none ui:items-center ui:rounded-sm ui:px-2 ui:py-1.5",
  "ui:data-disabled:cursor-not-allowed",
  "ui:text-sm ui:font-normal ui:leading-tight ui:text-text-default ui:outline-none",
  "ui:data-highlighted:bg-background-200",
  "ui:data-[state=checked]:bg-background-200",
]);
