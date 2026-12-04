import type * as React from "react";
import { cn } from "../utils/cn";
import { type ServiceState, statusCellVariants } from "./status-variants";

export interface StatusHistoryPoint {
  /** Stable key of the period (e.g. its ISO timestamp). */
  key: string;
  state: ServiceState;
  /** Hover text of the cell: when and what (e.g. "10:00 · 99,8 %"). */
  label?: string;
}

export interface StatusHistoryProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** One cell per period, oldest first. The app decides the state of each one. */
  points: StatusHistoryPoint[];
  /** Visible caption above the strip. */
  caption?: React.ReactNode;
  /** Under the left end (e.g. "hace 24 h"). */
  startLabel?: React.ReactNode;
  /** Under the right end (e.g. "ahora"). */
  endLabel?: React.ReactNode;
}

/** History strip: a row of cells, one per period, coloured by state (uptime style). */
export function StatusHistory({
  points,
  caption,
  startLabel,
  endLabel,
  className,
  "aria-label": ariaLabel,
  ...rest
}: StatusHistoryProps) {
  return (
    <div data-slot="status-history" className={cn("ui:malbec-font-sans ui:flex ui:flex-col ui:gap-1", className)} {...rest}>
      {caption ? <div className="ui:text-xs ui:text-malbec-muted-text">{caption}</div> : null}
      <div role="img" aria-label={ariaLabel} className="ui:flex ui:h-6 ui:items-stretch ui:gap-[2px]">
        {points.map((point) => (
          <div key={point.key} data-state={point.state} title={point.label} className={statusCellVariants({ state: point.state })} />
        ))}
      </div>
      {startLabel || endLabel ? (
        <div className="ui:flex ui:justify-between ui:text-[11px] ui:text-malbec-muted-text">
          <span>{startLabel}</span>
          <span>{endLabel}</span>
        </div>
      ) : null}
    </div>
  );
}
