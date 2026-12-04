"use client";

import { CircleAlert, CircleCheck, CircleHelp, CircleX } from "lucide-react";
import type * as React from "react";
import { useMalbecLabels } from "../i18n/MalbecLabelsProvider";
import { cn } from "../utils/cn";
import { type ServiceState, statusIndicatorVariants } from "./status-variants";

const ICON = { ok: CircleCheck, warn: CircleAlert, down: CircleX, unknown: CircleHelp } as const;

export interface StatusIndicatorProps extends React.HTMLAttributes<HTMLSpanElement> {
  state: ServiceState;
  /** Text next to the icon. Defaults to the locale's label for the state. */
  label?: React.ReactNode;
}

/** State of a service: icon + text in the state's colour. The colour never goes alone. */
export function StatusIndicator({ state, label, className, ...rest }: StatusIndicatorProps) {
  const labels = useMalbecLabels();
  const Icon = ICON[state];
  const text = label ?? { ok: labels.statusOk, warn: labels.statusWarn, down: labels.statusDown, unknown: labels.statusUnknown }[state];
  return (
    <span
      data-slot="status-indicator"
      data-state={state}
      className={cn(statusIndicatorVariants({ state }), className)}
      {...rest}
    >
      <Icon aria-hidden />
      {text}
    </span>
  );
}
