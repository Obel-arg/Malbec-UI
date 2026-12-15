import { describe, expect, it } from "vitest";

import {
  DEFAULT_POINTS,
  fillRanks,
  litCount,
  liveRanks,
  LOADER_CYCLE_MS,
  loaderProgress,
  partProgress,
  pointCount,
  pointGlow,
  soldShare,
  spiralPoints,
} from "./spiral-model";

/** Cuántos puntos de cada parte están encendidos (más de la mitad) en el instante `t`. */
function litAt(t: number, n = 1200) {
  const points = spiralPoints(n);
  // la "uva" del test: los puntos del cuarto central (en la app la decide la silueta)
  const inGrape = Uint8Array.from(points, (p) => (p.r < 0.5 ? 1 : 0));
  const keys = new Float64Array(n);
  const order = new Uint32Array(n);
  const ranks = new Float32Array(n);
  fillRanks(points, inGrape, t, keys, order, ranks);
  const part = partProgress(loaderProgress(t));
  let grape = 0;
  let rest = 0;
  let grapeTotal = 0;
  points.forEach((_, i) => {
    const lit = pointGlow(ranks[i]!, inGrape[i] ? part.grape : part.rest) > 0.5;
    if (inGrape[i]) {
      grapeTotal++;
      if (lit) grape++;
    } else if (lit) rest++;
  });
  return { grape: grape / grapeTotal, rest: rest / (n - grapeTotal) };
}

describe("spiral-model (la espiral de la salida programada)", () => {
  it("dibuja un punto por entrada hasta 7.000 y después uno cada varias", () => {
    expect(pointCount(3000)).toBe(3000);
    expect(pointCount(45_000)).toBe(6429);
    expect(pointCount(null)).toBe(DEFAULT_POINTS);
    expect(pointCount(0)).toBe(DEFAULT_POINTS);
  });

  it("reparte exactamente los puntos pedidos, siempre en el mismo lugar", () => {
    const a = spiralPoints(800);
    expect(a).toHaveLength(800);
    expect(spiralPoints(800)[123]).toEqual(a[123]);
    expect(Math.max(...a.map((p) => p.r))).toBeLessThan(1.05);
  });

  it("va y vuelve a velocidad pareja: la vuelta es la ida al revés", () => {
    expect(loaderProgress(0)).toBe(0);
    expect(loaderProgress(LOADER_CYCLE_MS / 2)).toBeCloseTo(1, 5);
    expect(loaderProgress(LOADER_CYCLE_MS / 4)).toBeCloseTo(0.5, 2);
    expect(loaderProgress(LOADER_CYCLE_MS * 0.2)).toBeCloseTo(loaderProgress(LOADER_CYCLE_MS * 0.8), 6);
    // sin pausas: entre dos cuartos del ciclo avanza lo mismo
    const step = (a: number, b: number) => loaderProgress(LOADER_CYCLE_MS * b) - loaderProgress(LOADER_CYCLE_MS * a);
    expect(step(0.1, 0.2)).toBeCloseTo(step(0.3, 0.4), 2);
  });

  it("primero se arma la uva y el resto arranca antes de que termine", () => {
    expect(partProgress(0.2)).toEqual({ grape: expect.closeTo(0.476, 2), rest: 0 });
    const overlap = partProgress(0.35);
    expect(overlap.grape).toBeGreaterThan(0.8);
    expect(overlap.grape).toBeLessThan(1);
    expect(overlap.rest).toBeGreaterThan(0);
  });

  it("enciende la uva antes que el resto, y la vuelta deja la uva sola al final", () => {
    const early = litAt(LOADER_CYCLE_MS * 0.1);
    expect(early.grape).toBeGreaterThan(0.3);
    expect(early.rest).toBe(0);
    const full = litAt(LOADER_CYCLE_MS * 0.5);
    expect(full.grape).toBe(1);
    expect(full.rest).toBe(1);
    const late = litAt(LOADER_CYCLE_MS * 0.9);
    expect(late.grape).toBeGreaterThan(0.3);
    expect(late.rest).toBe(0);
    expect(litAt(0)).toEqual({ grape: 0, rest: 0 });
  });

  it("en vivo enciende exactamente la parte vendida, del centro hacia afuera", () => {
    const points = spiralPoints(1000);
    const ranks = liveRanks(points);
    const count = litCount(points.length, 34_200, 45_000);
    expect(count).toBe(760);
    const lit = points.filter((_, i) => ranks[i]! < count);
    expect(lit).toHaveLength(760);
    const meanR = (list: typeof points) => list.reduce((sum, p) => sum + p.r, 0) / list.length;
    expect(meanR(lit)).toBeLessThan(meanR(points.filter((_, i) => ranks[i]! >= count)));
  });

  it("sin aforo o sin dato no enciende nada, y nunca pasa del aforo", () => {
    expect(soldShare(null, 1000)).toBe(0);
    expect(soldShare(500, null)).toBe(0);
    expect(soldShare(1200, 1000)).toBe(1);
  });
});
