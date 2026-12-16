import type * as React from "react";
import { cn } from "../utils/cn";

export interface TileProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** La cifra, ya formateada. Arriba, en 15 px (17 px desde sm), en un solo renglón. */
  value: React.ReactNode;
  /** Qué es la cifra, debajo en muted (sentence case, nunca en mayúsculas). */
  label: React.ReactNode;
  /** Un renglón más, opcional (p. ej. "a las 21:04"). */
  sub?: React.ReactNode;
}

/**
 * La placa de dato de Salidas a la venta (Malbec Live, taller del 14/12/2026): vidrio claro sobre la tarjeta con halo,
 * filo de luz arriba y un contorno apenas marcado. La cifra primero y el label debajo. Van todas a la par en una fila
 * (taller del 15/12/2026, «A»): ver el pattern Sale launch.
 */
export function Tile({ value, label, sub, className, ...rest }: TileProps) {
  return (
    <div
      data-slot="tile"
      className={cn(
        "ui:flex ui:min-w-0 ui:flex-col ui:gap-0.5 ui:rounded-[14px] ui:bg-malbec-tile ui:px-3.5 ui:pb-[11px] ui:pt-2.5 ui:shadow-[inset_0_1px_0_white,0_0_0_1px_var(--color-malbec-tile-ring)]",
        className,
      )}
      {...rest}
    >
      <span className="ui:whitespace-nowrap ui:text-[15px] ui:font-medium ui:tabular-nums ui:text-malbec-ink ui:sm:text-[17px]">
        {value}
      </span>
      <span className="ui:text-[12px] ui:leading-[15px] ui:text-malbec-muted-text">{label}</span>
      {sub && <span className="ui:truncate ui:text-[12px] ui:tabular-nums ui:text-malbec-muted-text">{sub}</span>}
    </div>
  );
}
