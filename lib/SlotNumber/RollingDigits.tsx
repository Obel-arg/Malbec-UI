"use client";

import * as React from "react";
import { cn } from "../utils/cn";

export interface RollingDigitsProps {
  /** Los dígitos a mostrar, ya con su relleno ("07", "59"). */
  text: string;
  className?: string;
}

/**
 * Los dígitos que cambian bajan a su lugar (630 ms) y los que no cambian quedan quietos: el reloj de la cuenta
 * regresiva de Salidas a la venta. Para cifras que saltan de a mucho, `SlotNumber`. Con "reducir movimiento",
 * cambian sin animar.
 */
export function RollingDigits({ text, className }: RollingDigitsProps) {
  const boxRef = React.useRef<HTMLSpanElement>(null);
  // El texto anterior, para saber qué dígitos bajan (estado derivado: se actualiza en el render que cambia).
  const [change, setChange] = React.useState({ from: text, to: text });
  if (change.to !== text) setChange({ from: change.to, to: text });

  React.useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box || change.from === change.to || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    box.querySelectorAll<HTMLElement>("[data-reel]").forEach((reel) => {
      reel.animate([{ transform: "translateY(0)" }, { transform: "translateY(-50%)" }], {
        duration: 630,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "both",
      });
    });
  }, [change]);

  const from = change.from.padStart(text.length, " ");
  return (
    <span ref={boxRef} data-slot="rolling-digits" className={cn("ui:inline-flex ui:tabular-nums", className)}>
      {[...text].map((digit, i) =>
        from[i] === digit ? (
          <span key={i} className="ui:block ui:h-[1.2em] ui:overflow-hidden">
            {digit}
          </span>
        ) : (
          <span key={`${i}-${text}`} className="ui:block ui:h-[1.2em] ui:overflow-hidden">
            <span data-reel className="ui:flex ui:flex-col">
              <span className="ui:block ui:h-[1.2em]">{from[i]}</span>
              <span className="ui:block ui:h-[1.2em]">{digit}</span>
            </span>
          </span>
        ),
      )}
    </span>
  );
}
