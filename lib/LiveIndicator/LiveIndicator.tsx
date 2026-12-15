import type * as React from "react";
import { GRAPE_PATH, GRAPE_VIEWBOX } from "../DotSpiral/spiral-model";
import { cn } from "../utils/cn";

export interface LiveIndicatorProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Alto de la uva en px. 12 dentro de un Badge. */
  size?: number;
}

/**
 * «En vivo» de Malbec (Isa, 14/12/2026): la uva en el color de marca de la app, latiendo y dejando una onda en cada
 * latido. Reemplaza al punto rojo, que se leía como error. Va dentro del Badge, antes de `Badge.Text`. Es
 * decorativa: el texto del Badge dice el estado. Con "reducir movimiento", quieta.
 */
export function LiveIndicator({ size = 12, className, ...rest }: LiveIndicatorProps) {
  return (
    <span
      aria-hidden
      data-slot="live-indicator"
      className={cn("ui:relative ui:isolate ui:inline-grid ui:place-items-center ui:text-primary", className)}
      {...rest}
    >
      <span data-slot="live-indicator-ripple" className="ui:absolute ui:-inset-[3px] ui:-z-10 ui:rounded-full ui:bg-primary" />
      <svg
        height={size}
        viewBox={`0 0 ${GRAPE_VIEWBOX.width} ${GRAPE_VIEWBOX.height}`}
        width={(size * GRAPE_VIEWBOX.width) / GRAPE_VIEWBOX.height}
      >
        <path d={GRAPE_PATH} fill="currentColor" />
      </svg>
    </span>
  );
}
