import { cva } from "class-variance-authority";

/** Service status: ok, degraded, down, or no data for the period. */
export type ServiceState = "ok" | "warn" | "down" | "unknown";

export const statusIndicatorVariants = cva(
  "ui:malbec-font-sans ui:inline-flex ui:items-center ui:gap-1.5 ui:text-sm ui:font-medium ui:[&_svg]:size-4 ui:[&_svg]:shrink-0",
  {
    variants: {
      state: {
        ok: "ui:text-malbec-status-ok",
        warn: "ui:text-malbec-status-warn",
        down: "ui:text-malbec-status-down",
        unknown: "ui:text-malbec-status-unknown",
      },
    },
  },
);

export const statusCellVariants = cva("ui:min-w-[2px] ui:flex-1 ui:rounded-[2px] ui:hover:opacity-70", {
  variants: {
    state: {
      ok: "ui:bg-malbec-status-ok-fill",
      warn: "ui:bg-malbec-status-warn-fill",
      down: "ui:bg-malbec-status-down-fill",
      unknown: "ui:bg-malbec-status-unknown-fill",
    },
  },
});
