"use client";

import * as React from "react";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { Badge } from "../Badge/Badge";
import { GRAPE_PATH, GRAPE_VIEWBOX } from "../DotSpiral/spiral-model";
import { useMalbecLabels } from "../i18n/MalbecLabelsProvider";
import { Tooltip } from "../Tooltip/Tooltip";
import { cn } from "../utils/cn";
import { PRODUCT_NAMES, type MalbecProduct } from "./products";

export interface ShareChipProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** The product on the other side: where it went, or where it came from. */
  product: MalbecProduct;
  /** `sent`: you shared it (↗). `received`: it was shared with you (↙). */
  direction: "sent" | "received";
  /** Who is on the other side (an agency, a management), or the product's short name. */
  label: React.ReactNode;
  /** Who and when, in the tooltip. Without it, no tooltip. */
  tooltip?: React.ReactNode;
  /** The shared data isn't current (stale, stopped, unavailable): the chip greys out. Say why in `tooltip`. */
  quiet?: boolean;
  size?: "sm" | "md";
}

/**
 * The direction mark of a share (C2, chosen by Isa): the product's grape, who is on the other side and
 * an arrow that leaves (↗, you shared it) or comes in (↙, it was shared with you). Who and when go in
 * the tooltip. The arrow's meaning travels to screen readers in the aria-label.
 */
export function ShareChip({
  product,
  direction,
  label,
  tooltip,
  quiet = false,
  size = "md",
  className,
  "aria-label": ariaLabel,
  ...rest
}: ShareChipProps) {
  const labels = useMalbecLabels();
  const Arrow = direction === "sent" ? ArrowUpRight : ArrowDownLeft;
  const fallbackLabel =
    typeof label === "string"
      ? `${label}, ${direction === "sent" ? labels.shareSent : labels.shareReceived} · ${PRODUCT_NAMES[product]}`
      : undefined;

  const chip = (
    <Badge
      data-slot="share-chip"
      data-direction={direction}
      data-product={product}
      data-quiet={quiet ? "" : undefined}
      aria-label={ariaLabel ?? fallbackLabel}
      variant="outline"
      size={size === "sm" ? "xs" : "md"}
      className={cn("ui:shrink-0 ui:cursor-default", quiet && "ui:opacity-55", className)}
      {...rest}
    >
      <Badge.Icon>
        <svg
          aria-hidden
          viewBox={`0 0 ${GRAPE_VIEWBOX.width} ${GRAPE_VIEWBOX.height}`}
          style={{ color: quiet ? "var(--color-malbec-muted-text)" : `var(--color-malbec-product-${product})` }}
        >
          <path d={GRAPE_PATH} fill="currentColor" />
        </svg>
      </Badge.Icon>
      <Badge.Text className="ui:max-w-[180px] ui:truncate">{label}</Badge.Text>
      <Badge.Icon>
        <Arrow aria-hidden />
      </Badge.Icon>
    </Badge>
  );

  if (!tooltip) return chip;
  return (
    <Tooltip.Provider>
      <Tooltip>
        <Tooltip.Trigger asChild>{chip}</Tooltip.Trigger>
        <Tooltip.Content className="ui:max-w-[280px]">{tooltip}</Tooltip.Content>
      </Tooltip>
    </Tooltip.Provider>
  );
}
