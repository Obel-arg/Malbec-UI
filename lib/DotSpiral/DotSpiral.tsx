"use client";

import * as React from "react";
import { cn } from "../utils/cn";
import {
  fillRanks,
  GRAPE_PATH,
  grapeFrame,
  litCount,
  liveRanks,
  loaderProgress,
  partProgress,
  pointCount,
  pointGlow,
  SPIRAL_SIZE,
  spiralPoints,
} from "./spiral-model";

/** Del loader a lo encendido cuando llega el primer valor con la espiral en pantalla. */
const SETTLE_MS = 1100;
/** El latido de los puntos que se encienden con un valor nuevo. */
const PULSE_MS = 900;
/** Los que están entrando se agrupan en 8 niveles de brillo: 10 trazos por cuadro en vez de miles. */
const LEVELS = 8;

/** Opacidades por fondo: loader apagado, loader encendido, en vivo apagado, en vivo encendido. */
const ALPHAS = {
  light: [0.3, 0.85, 0.13, 0.6],
  dark: [0.18, 0.9, 0.1, 0.82],
} as const;

const easeInOut = (x: number) => -(Math.cos(Math.PI * x) - 1) / 2;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** "rgb(63, 63, 70)" → "63,63,70": la tinta sale del color CSS del canvas (un token), no de un hex. */
function inkOf(el: HTMLElement): string {
  const parts = getComputedStyle(el).color.match(/[\d.]+/g);
  return parts && parts.length >= 3 ? parts.slice(0, 3).join(",") : "63,63,70";
}

export interface DotSpiralProps extends Omit<React.CanvasHTMLAttributes<HTMLCanvasElement>, "children" | "onProgress"> {
  /** Total de lugares: un punto por lugar hasta 7.000. Sin total, la espiral es decorativa (6.000 puntos). */
  total: number | null;
  /**
   * Sin `value` la espiral es un loader: se llena desde el medio, asoma la uva de Malbec y vuelve en reversa, en
   * loop. Con `value` enciende esa parte del total, del centro hacia afuera; cada aumento late. Si llega con el
   * loader en pantalla, el loader se asienta en lo encendido. `null` = sin dato (nada encendido).
   */
  value?: number | null;
  /** Fondo sobre el que va: `dark` usa puntos claros con más contraste entre apagados y encendidos. */
  tone?: "light" | "dark";
  /** Cada cuadro avisa cuánto va del llenado del loader (0 a 1). `GlowBackdrop` lo usa para su halo. */
  onProgress?: (progress: number) => void;
}

/**
 * La espiral de puntos de Salidas a la venta (Malbec Live, taller del 14/12/2026). Con "reducir movimiento" queda
 * quieta; fuera de la pantalla no se dibuja. El tamaño lo da `className` (el lienzo se escala con CSS).
 */
export function DotSpiral({ total, value, tone = "light", onProgress, className, ...rest }: DotSpiralProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const onProgressRef = React.useRef(onProgress);
  React.useEffect(() => {
    onProgressRef.current = onProgress;
  }, [onProgress]);
  const valueRef = React.useRef(value);
  const toneRef = React.useRef(tone);
  /** Despierta el dibujo cuando cambia el valor o el tono (quieta, la espiral no dibuja cuadros). */
  const wakeRef = React.useRef<(() => void) | null>(null);

  React.useEffect(() => {
    valueRef.current = value;
    wakeRef.current?.();
  }, [value]);

  React.useEffect(() => {
    toneRef.current = tone;
    wakeRef.current?.();
  }, [tone]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const points = spiralPoints(pointCount(total));
    const n = points.length;
    const { k: scale, ox, oy } = grapeFrame();
    const grape = new Path2D(GRAPE_PATH);
    const inGrape = Uint8Array.from(points, (p) =>
      ctx.isPointInPath(grape, (p.x - ox) / scale, (p.y - oy) / scale) ? 1 : 0,
    );
    const live = liveRanks(points);
    // Arreglos reusados entre cuadros: crearlos en cada cuadro trababa la animación cada pocos segundos.
    const keys = new Float64Array(n);
    const order = new Uint32Array(n);
    const ranks = new Float32Array(n);
    const glow = new Float32Array(n);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let ink = inkOf(canvas);
    let settleAt: number | null = null;
    let lit = valueRef.current === undefined ? 0 : litCount(n, valueRef.current, total);
    let pulse = { from: lit, at: 0 };

    const draw = (t: number) => {
      const isLive = valueRef.current !== undefined;
      const k = !isLive ? 0 : settleAt === null ? 1 : easeInOut(Math.min(1, (t - settleAt) / SETTLE_MS));
      const looping = k < 1 && !reduced;
      const progress = looping ? loaderProgress(t) : 0;
      if (looping) {
        const part = partProgress(progress);
        fillRanks(points, inGrape, t, keys, order, ranks);
        for (let i = 0; i < n; i++) glow[i] = pointGlow(ranks[i]!, inGrape[i] ? part.grape : part.rest);
      } else glow.fill(0);
      const e = Math.min(1, (t - pulse.at) / PULSE_MS);
      const pulsing = pulse.from < lit && e < 1;
      for (let i = 0; i < n; i++) {
        const rank = live[i]!;
        if (pulsing && rank >= pulse.from && rank < lit) {
          glow[i] = -1;
          continue;
        }
        glow[i] = mix(glow[i]!, isLive && rank < lit ? 1 : 0, k);
      }

      const px = SPIRAL_SIZE / (canvas.clientWidth || 150);
      const rOff = 0.5 * px;
      const rOn = mix(0.78, 0.72, k) * px;
      const [offAlpha, onAlpha, liveOffAlpha, liveOnAlpha] = ALPHAS[toneRef.current];
      const base = mix(offAlpha, liveOffAlpha, k);
      const top = mix(onAlpha, liveOnAlpha, k);
      ctx.clearRect(0, 0, SPIRAL_SIZE, SPIRAL_SIZE);
      for (let level = 0; level <= LEVELS + 1; level++) {
        const step = 0.969 / LEVELS;
        const lo = level === 0 ? -0.5 : level === LEVELS + 1 ? 0.999 : 0.03 + (level - 1) * step;
        const hi = level === 0 ? 0.03 : level === LEVELS + 1 ? 2 : 0.03 + level * step;
        const g = level === 0 ? 0 : level === LEVELS + 1 ? 1 : (lo + hi) / 2;
        const r = rOff + (rOn - rOff) * g;
        ctx.fillStyle = `rgba(${ink},${base + (top - base) * g})`;
        ctx.beginPath();
        for (let i = 0; i < n; i++) {
          const v = glow[i]!;
          if (v <= lo || v > hi) continue;
          const p = points[i]!;
          ctx.moveTo(p.x + r, p.y);
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        }
        ctx.fill();
      }
      if (pulsing) {
        // Un solo trazo (pintados de a uno, los que se tocan se suman y queda un aro oscuro) y un latido chico.
        const ee = easeInOut(e);
        const r = rOff + (rOn + 0.45 * px * Math.sin(Math.PI * e) - rOff) * ee;
        ctx.fillStyle = `rgba(${ink},${base + (top - base) * ee})`;
        ctx.beginPath();
        for (let i = 0; i < n; i++) {
          if (glow[i] !== -1) continue;
          const p = points[i]!;
          ctx.moveTo(p.x + r, p.y);
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        }
        ctx.fill();
      }
      onProgressRef.current?.(progress * (1 - k));
      // ¿Otro cuadro? El loader y el asentarse sí; con valor, solo mientras late un aumento.
      return looping || pulsing;
    };

    let raf = 0;
    let visible = true;
    const frame = (t: number) => {
      raf = 0;
      if (!visible || draw(t)) raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    wakeRef.current = () => {
      ink = inkOf(canvas);
      const now = performance.now();
      const next = valueRef.current;
      if (next === undefined) {
        settleAt = null;
        lit = 0;
        start();
        return;
      }
      const target = litCount(n, next, total);
      // Llegó el primer valor con el loader en pantalla: se asienta. Después, cada aumento late.
      const wasLoader = settleAt === null && lit === 0 && raf !== 0 && !reduced;
      if (wasLoader) settleAt = now;
      const settling = settleAt !== null && now - settleAt < SETTLE_MS;
      pulse = { from: !reduced && !settling && target > lit ? lit : target, at: now };
      lit = target;
      start();
    };
    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => {
            visible = entry?.isIntersecting ?? true;
          });
    observer?.observe(canvas);
    start();
    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
      wakeRef.current = null;
    };
  }, [total]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      data-slot="dot-spiral"
      data-tone={tone}
      height={SPIRAL_SIZE}
      width={SPIRAL_SIZE}
      className={cn(
        "ui:block ui:aspect-square",
        tone === "dark" ? "ui:text-malbec-on-dark" : "ui:text-malbec-icon",
        className,
      )}
      {...rest}
    />
  );
}
