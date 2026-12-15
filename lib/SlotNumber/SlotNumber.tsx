"use client";

import * as React from "react";
import { cn } from "../utils/cn";

import { type SlotCell, slotReels } from "./slot-reels";

const SPINS = 6;
const SPIN_MS = 900;
const EXTRA_MS_PER_REEL = 180;
const STAGGER_MS = 60;
const EASING = "cubic-bezier(0.22, 1, 0.36, 1)";
/** El rodillo se ve cortado arriba y abajo con el borde difuminado, como una ventanita de tragamonedas. */
const REEL_MASK = "linear-gradient(transparent, black 15%, black 85%, transparent)";

type Spin = { from: string; to: string };

/**
 * Un número que, al cambiar, gira sus dígitos como una tragamonedas (MLIVE-489): pasan por varios números con
 * desenfoque de movimiento y frenan de izquierda a derecha. Con "reducir movimiento" cambia sin animar.
 */
export interface SlotNumberProps {
  /** El número ya formateado ("12.480", "$ 3,2 M"): giran solo los dígitos que cambian. */
  text: string;
  className?: string;
}

export function SlotNumber({ text, className }: SlotNumberProps) {
  const [shown, setShown] = React.useState(text);
  const [spin, setSpin] = React.useState<Spin | null>(null);
  const boxRef = React.useRef<HTMLSpanElement>(null);

  if (text !== shown) {
    setShown(text);
    setSpin(prefersReducedMotion() ? null : { from: shown, to: text });
  }

  React.useLayoutEffect(() => {
    const box = boxRef.current;
    if (!spin || !box) return;
    const reels = [...box.querySelectorAll<HTMLElement>("[data-reel]")];
    const entering = [...box.querySelectorAll<HTMLElement>("[data-enters]")];
    const animations = reels.map((reel, order) => {
      const cells = reel.childElementCount;
      return reel.animate(
        [
          { transform: "translateY(0)", filter: "blur(0)" },
          { filter: "blur(1.6px)", offset: 0.2 },
          { filter: "blur(0.4px)", offset: 0.75 },
          { transform: `translateY(-${((cells - 1) / cells) * 100}%)`, filter: "blur(0)" },
        ],
        { duration: SPIN_MS + order * EXTRA_MS_PER_REEL, delay: order * STAGGER_MS, easing: EASING, fill: "both" },
      );
    });
    // Los lugares que el número no tenía (93 → 104) se abren de a poco: si aparecen con su ancho entero, todo el
    // número salta un dígito al arrancar el giro.
    const opening = entering.map((cell) =>
      cell.animate([{ width: "0px" }, { width: `${cell.scrollWidth}px` }], {
        duration: SPIN_MS * 0.6,
        easing: "cubic-bezier(0.4, 0, 0.2, 1)",
      }),
    );
    animations.push(...opening);
    let cancelled = false;
    void Promise.all(animations.map((animation) => animation.finished))
      .then(() => !cancelled && setSpin(null))
      .catch(() => undefined);
    return () => {
      cancelled = true;
      animations.forEach((animation) => animation.cancel());
    };
  }, [spin]);

  return (
    // align-top: los rodillos (con overflow) cambian la línea de base; sin esto el bloque subía 7 px mientras gira.
    <span ref={boxRef} data-slot="slot-number" className={cn("ui:inline-flex ui:align-top ui:leading-[1.2em]", className)}>
      <span className="ui:sr-only">{shown}</span>
      <span aria-hidden className="ui:inline-flex">
        {spin ? slotReels(spin.from, spin.to, SPINS).map(renderCell) : <span className="ui:block ui:h-[1.2em]">{shown}</span>}
      </span>
    </span>
  );

  function renderCell(cell: SlotCell, index: number) {
    const enters = cell.enters ? "" : undefined;
    if (!cell.reel) {
      return (
        <span key={index} data-enters={enters} className="ui:block ui:h-[1.2em] ui:overflow-hidden">
          {cell.to}
        </span>
      );
    }
    return (
      <span key={index} data-enters={enters} className="ui:block ui:h-[1.2em] ui:overflow-hidden" style={{ maskImage: REEL_MASK }}>
        <span data-reel className="ui:flex ui:flex-col">
          {cell.reel.map((digit, step) => (
            <span key={step} className="ui:block ui:h-[1.2em]">
              {digit}
            </span>
          ))}
        </span>
      </span>
    );
  }
}

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
