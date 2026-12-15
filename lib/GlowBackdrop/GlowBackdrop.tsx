import type * as React from "react";
import { cn } from "../utils/cn";

/** Grano fino de papel, apenas marcado: se mezcla con el fondo sin oscurecerlo. */
const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .3  0 0 0 0 .3  0 0 0 0 .33  0 0 0 .07 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

/** Luz apenas tintada que crece y se intensifica con `--fill` (0 a 1), centrada en `origin`. */
const halo = (origin: string) =>
  `radial-gradient(calc(260px + 220px * var(--fill, 0)) calc(220px + 160px * var(--fill, 0)) at ${origin}, rgb(var(--malbec-glow-rgb) / calc(.06 + .22 * var(--fill, 0))), transparent 70%)`;

export interface GlowBackdropProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Centro del halo, en coordenadas del contenedor. Por defecto, el centro de una espiral de 256 px a la izquierda. */
  origin?: string;
  /** Cuánto se llenó (0 a 1). Sin esto, lo lee de `--fill` del contenedor (lo que hace `DotSpiral` con `onProgress`). */
  fill?: number;
}

/**
 * El fondo de la tarjeta de la espiral (Salidas a la venta, Malbec Live): halo que sigue al llenado y grano. Va como
 * primer hijo de un contenedor `relative isolate` (queda detrás, en `-z-10`). Para que el halo siga al loader sin
 * renders, el contenedor recibe `--fill` desde `onProgress` de `DotSpiral`.
 */
export function GlowBackdrop({ origin = "128px 50%", fill, className, style, ...rest }: GlowBackdropProps) {
  const fillStyle = fill === undefined ? undefined : ({ "--fill": fill } as React.CSSProperties);
  return (
    <span
      aria-hidden
      data-slot="glow-backdrop"
      className={cn("ui:pointer-events-none ui:absolute ui:inset-0 ui:-z-10", className)}
      style={{ ...fillStyle, ...style }}
      {...rest}
    >
      <span className="ui:absolute ui:inset-0" style={{ backgroundImage: halo(origin) }} />
      <span className="ui:absolute ui:inset-0 ui:opacity-80 ui:mix-blend-multiply" style={{ backgroundImage: GRAIN }} />
    </span>
  );
}
