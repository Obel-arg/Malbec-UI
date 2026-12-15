import type * as React from "react";
import { cn } from "../utils/cn";

export interface MeterProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Porcentaje (0 a 100). `null` = sin dato: no se dibuja nada (no se inventa un denominador). */
  value: number | null;
  /** Desde este % la barra pasa al verde de "casi lleno". Por defecto, 90. */
  highlightFrom?: number;
  /** Texto al lado de la barra. Por defecto, el % redondeado ("72%"). `false` lo oculta. */
  label?: React.ReactNode | false;
}

/**
 * Barra de ocupación de 4 px con el % al lado (Salidas a la venta, Malbec Live). Gris tinta hasta `highlightFrom`,
 * verde desde ahí. Va en una celda de tabla o en una placa.
 */
export function Meter({ value, highlightFrom = 90, label, className, ...rest }: MeterProps) {
  if (value === null) return null;
  const pct = Math.max(0, Math.min(100, value));
  const text = label === undefined ? `${Math.round(pct)}%` : label;
  return (
    <span data-slot="meter" className={cn("ui:flex ui:items-center ui:gap-2", className)} {...rest}>
      <span
        role="meter"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pct)}
        className="ui:h-1 ui:w-20 ui:shrink-0 ui:overflow-hidden ui:rounded-full ui:bg-background-300"
      >
        <span
          className={cn(
            "ui:block ui:h-full ui:rounded-full",
            pct >= highlightFrom ? "ui:bg-(--color-malbec-badge-green-text)" : "ui:bg-malbec-icon",
          )}
          style={{ width: `${pct}%` }}
        />
      </span>
      {text !== false && <span className="ui:text-[12px] ui:tabular-nums ui:text-malbec-ink">{text}</span>}
    </span>
  );
}
