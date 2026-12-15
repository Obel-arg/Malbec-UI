/**
 * La espiral de una salida programada (taller de Isa, 14/12/2026): un punto por cada pocas entradas del aforo,
 * repartidos en un disco con borde difuso (más ralo hacia el borde, no más transparente), como la vista completa
 * de la app mobile. Antes de abrir funciona como loader: se llena desde el medio, asoma la uva de Malbec y vuelve
 * en reversa, en loop, a velocidad pareja.
 *
 * Configuración elegida: Llenado · Asoma la uva · Irregular 50 · Uva 21 · Difuminado 80 · ciclo 7,2 s.
 * Cada valor salió de una corrección concreta en el taller: sin pausas, la vuelta es la ida al revés, y la uva y el
 * resto avanzan con el mismo ritmo relativo y solapados.
 *
 * Todo acá es puro (sin DOM): el componente decide qué puntos caen dentro de la uva con `Path2D`.
 */

/** Lado del lienzo en unidades de dibujo; el canvas se escala con CSS. */
export const SPIRAL_SIZE = 720;
/** Un punto cada tantas entradas como mucho: con más aforo, un punto representa a dos o tres. */
export const MAX_POINTS = 7000;
/** Sin aforo cargado la espiral es decorativa: no dice cuántos lugares hay. */
export const DEFAULT_POINTS = 6000;
export const LOADER_CYCLE_MS = 7200;

const IRREGULAR = 0.5;
const GRAPE_LEAD = 0.21;
const BLUR = 0.8;
/** La uva ocupa la primera parte de la ida y el resto arranca antes de que termine (sin freno entre una y otra). */
const GRAPE_END = 0.42;
const REST_START = 0.26;

/** Malbec's grape, viewBox 0 0 24 34 (la misma de `apps/mobile/src/ui/brand.ts`). */
export const GRAPE_PATH =
  "M18.1777 1.7168L18.1807 1.71582L18.2588 1.9834L18.332 2.22266L18.3291 2.22363L18.3662 2.34863L17.3711 2.64062L17.6924 3.71777L18.7393 3.43359L19.0654 4.43262L21.54 3.76953L21.8516 4.8457L22.959 4.57422V4.57324L23.5127 6.38574L22.3916 6.75098L22.6201 7.71387L20.2314 8.43164L20.4424 9.40723L21.667 9.125L22.6455 12.3984L19.1787 13.4873L19.1816 13.498L18.9072 13.5791L18.6777 12.7949L18.5869 12.5273L17.5986 12.8164L17.9062 13.8662L18.8281 13.626L19.1895 14.8115L20.1484 14.5928L20.7988 16.8359L20.7998 16.835L20.9023 17.1826L19.9688 17.4561L20.3926 18.9678L19.4053 19.2676L19.6982 20.333L16.5322 21.335L17.1455 23.627L17.207 23.835L16.2354 24.1191L16.5918 25.334L15.4336 25.7061L15.7383 26.751L12.583 27.6768L13.1475 29.6221L12.123 29.9629L12.4268 31.0996L11.3203 31.4463L11.5811 32.4473L8.6084 33.3037L8.08008 33.459L7.81152 32.543L6.23438 33.0059L6.14453 32.6973L5.76855 31.4775L4.80371 31.7451L4.11133 29.3535L4 28.9736L4.90234 28.709L4.53906 27.4453L4.99414 27.3076L4.99219 27.3018L5.64355 27.1104L5.26367 25.9209L4.30078 26.2119L3.58398 24.1719L3.57812 24.1738L3.54199 24.0498L3.49512 23.917L2.64355 24.1855L2.11133 22.3984L2.98242 22.1426L2.62402 20.9111L3.68262 20.6006L3.30371 19.5391L2.15625 19.8516L1.78613 18.583L0.65625 18.9443L0 16.6836L1.13477 16.3604L1.07324 16.1504L0.847656 15.4229C0.847238 15.4062 0.845811 15.3906 0.845703 15.375L0.459961 14.0586L0.999023 13.9004L3.7373 13.0742L3.04395 10.3906L3.62695 10.2197V10.2188L4.25195 10.0361L3.92578 8.875L7.90234 7.72363L8.2207 8.83789L9.20801 8.57031L9.41016 8.51074L9.74121 9.63867L10.5332 9.42676L9.55762 6.09961L8.55469 6.36035L8.16309 4.99805L9.1875 4.69727L8.89746 3.70996L8.99805 3.68066L8.99609 3.67383L11.1787 3.03223L11.5459 4.20117L12.5 3.9209L12.1895 2.82422L13.2188 2.5166L12.9004 1.43262L13.5059 1.25586L13.5068 1.25977L15.1416 0.793945L15.458 1.77832L16.4746 1.48242L16.1318 0.448242L17.6504 0L18.1777 1.7168ZM5.69629 27.0996L6.37402 29.4111L6.93945 29.2451L7.18457 30.0811L7.83984 29.8887L7.66211 29.2812H7.66113L7.50391 28.7451L7.4043 28.4072L7.3457 28.2061L8.50293 27.8672C8.51119 27.8457 8.51814 27.8208 8.52344 27.7969L8.1123 26.3945L5.69629 27.0996ZM12.6582 21.1309C12.6567 21.1323 12.6524 21.1342 12.6514 21.1348L12.8691 21.8789L11.9561 22.1465L11.6875 21.2324L11.6475 21.1152L10.5996 21.3691L10.7744 21.9648L9.71582 22.2754L10.3887 24.3965L10.3877 24.3975L12.5059 23.79L12.2529 22.9111L12.1084 22.417L13.6436 21.9658L13.3379 20.9316L12.6582 21.1309ZM3.75195 20.5977V20.5986L4.49414 23.127L5.77148 22.7686L5.4707 21.7119L6.52246 21.3955L6.12207 19.9385L3.75195 20.5977ZM7.93457 15.6221L8.29102 16.8398L7.55078 17.0566L7.54883 17.0547L7.87988 18.1982L7.91406 18.1885L8.53223 18.0068L8.82715 19.0137L9.75586 18.7666L9.46094 17.6592L10.4678 17.3594L9.79492 15.0635L7.93457 15.6221ZM1.96777 14.9688L2.29199 16.0742L1.21582 16.3896L1.8291 18.4463L2.80176 18.125L2.7998 18.123L2.56934 17.3281L2.57812 17.3262L2.57031 17.3008L3.83203 16.9307L3.60254 16.1475L3.09277 16.2969L2.98633 15.9326L3.01562 15.9248L3.01465 15.9219L3.07129 15.9082L4.66211 15.4414L4.44141 14.7637L3.50391 15.0391L3.49121 15.043L3.33301 15.0889L3.18359 14.5811L3.22461 14.5674L1.96777 14.9688ZM13.791 15.3496L14.0928 16.3789L13.8877 16.4395L13.8896 16.4521L12.9131 16.7646L13.1416 17.4268L14.0615 17.1572L14.0859 17.1455L14.0879 17.1504L14.2432 17.1045L14.6318 18.4307L15.4688 18.1855L15.2207 17.2393L16.3682 16.8818L16.0459 15.7822L16.0479 15.7803L17.0928 15.4443L16.751 14.4824L13.791 15.3496ZM4.58496 10.0312L4.94043 11.2451L4.17969 11.4688L4.55566 12.8379L5.60254 12.5488L5.91406 13.54L8.03711 12.917L7.85938 12.2012L7.33008 10.3955L8.44238 10.0693L8.11035 8.97461L4.58496 10.0312ZM16.0225 11.6582L16.4238 13.1357L17.4561 12.7969L17.0254 11.3701L16.0225 11.6582ZM11.6641 9.19531L11.874 10.0322L10.9053 10.3076L11.374 11.957L12.4658 11.6445L12.1973 10.626L13.4971 10.2549L13.9961 12.1562L14.8486 11.8887L14.6445 11.001L15.6562 10.6963L15.2705 9.44043L14.2363 9.75L13.8555 8.55664L11.6641 9.19531ZM16.8145 4.06055L17.1064 4.99512H17.1074L17.9971 4.73633L17.6963 3.78125L16.8145 4.06055Z";
export const GRAPE_VIEWBOX = { width: 24, height: 34 } as const;
/** Alto de la uva dentro del lienzo: entra en la parte densa del disco, lejos del borde difuso. */
export const GRAPE_HEIGHT = 470;

export type SpiralPoint = { x: number; y: number; r: number; a: number; ph: number };

/** Cuántos puntos dibujar para un aforo: uno por entrada hasta 7.000, después uno cada dos o tres. */
export function pointCount(capacity: number | null): number {
  if (!capacity || capacity <= 0) return DEFAULT_POINTS;
  return Math.ceil(capacity / Math.max(1, Math.ceil(capacity / MAX_POINTS)));
}

/** Generador pseudoaleatorio fijo: la misma espiral en cada render y en cada máquina. */
function seeded(seed: number) {
  let x = seed;
  return () => (x = (x * 16807) % 2147483647) / 2147483647;
}

/**
 * Exactamente `n` puntos dentro de un disco con borde difuso: la densidad baja hacia el borde y el paso de la
 * grilla se ajusta (búsqueda binaria) hasta que entran los que hacen falta. Copia de `pointsFor` del taller mobile.
 */
export function spiralPoints(n: number): SpiralPoint[] {
  const W = SPIRAL_SIZE;
  const R = 340;
  const F = 90;
  const c = W / 2;
  const density = (x: number, y: number) => {
    const sd = R - Math.hypot(x - c, y - c);
    const t = Math.max(0, Math.min(1, (sd + 0.2 * F) / (1.2 * F)));
    return t * t * (3 - 2 * t);
  };
  const scatter = (step: number) => {
    const rnd = seeded(21);
    const out: { x: number; y: number }[] = [];
    for (let y = 0; y < W; y += step)
      for (let x = 0; x < W; x += step) {
        const px = x + rnd() * step;
        const py = y + rnd() * step;
        if (px < W && py < W && rnd() < density(px, py)) out.push({ x: px, y: py });
      }
    return out;
  };
  let lo = 1.5;
  let hi = 24;
  let pts = scatter(5);
  for (let k = 0; k < 22; k++) {
    const mid = (lo + hi) / 2;
    const g = scatter(mid);
    if (g.length >= n) {
      lo = mid;
      pts = g;
    } else hi = mid;
  }
  const rnd = seeded(7);
  return pts.slice(0, n).map((p) => {
    const ph = rnd();
    rnd();
    return { x: p.x, y: p.y, r: Math.hypot(p.x - c, p.y - c) / c, a: Math.atan2(p.y - c, p.x - c), ph };
  });
}

/** Dónde cae la uva en el lienzo: escala y origen para pasar un punto del lienzo al viewBox de la uva. */
export function grapeFrame() {
  const k = GRAPE_HEIGHT / GRAPE_VIEWBOX.height;
  const width = GRAPE_VIEWBOX.width * k;
  return { k, ox: (SPIRAL_SIZE - width) / 2, oy: (SPIRAL_SIZE - GRAPE_HEIGHT) / 2 };
}

/** Ida y vuelta a velocidad pareja (arranque y final apenas suavizados): 0 → 1 en la primera mitad, 1 → 0 después. */
export function loaderProgress(t: number, cycle = LOADER_CYCLE_MS): number {
  const x = (((t % cycle) + cycle) % cycle) / cycle;
  const steady = (u: number) => {
    const a = 0.01;
    if (u < a) return (u * u) / (2 * a * (1 - a));
    if (u > 1 - a) return 1 - ((1 - u) * (1 - u)) / (2 * a * (1 - a));
    return (u - a / 2) / (1 - a);
  };
  return x < 0.5 ? steady(x / 0.5) : steady(1 - (x - 0.5) / 0.5);
}

/** El avance de cada parte: la uva primero, el resto solapado, cada una de 0 a 1 con el mismo ritmo relativo. */
export function partProgress(progress: number): { grape: number; rest: number } {
  return {
    grape: Math.min(1, progress / GRAPE_END),
    rest: Math.max(0, (progress - REST_START) / (1 - REST_START)),
  };
}

/**
 * El turno de cada punto dentro de su parte (0 = el primero en encenderse), en el instante `t`. Desde el medio
 * hacia afuera, con un frente que ondula despacio (Irregular) y azar propio de cada punto (Difuminado). Los de la
 * uva arrancan antes. Escribe en `ranks` (se reusa entre cuadros: crear arreglos en cada cuadro trababa la
 * animación cada pocos segundos).
 */
export function fillRanks(
  points: SpiralPoint[],
  inGrape: Uint8Array,
  t: number,
  keys: Float64Array,
  order: Uint32Array,
  ranks: Float32Array,
) {
  const head = GRAPE_LEAD * 0.7;
  for (let i = 0; i < points.length; i++) {
    const p = points[i]!;
    const wave =
      (Math.sin(3 * p.a + t * 0.0006) +
        0.6 * Math.sin(5 * p.a - t * 0.0009 + 1.3) +
        0.35 * Math.sin(2 * p.a + t * 0.0004 + 4)) /
      1.95;
    keys[i] = 0.5 * p.r - (inGrape[i] ? head : 0) + IRREGULAR * 0.08 * wave + (0.1 + BLUR * 0.2) * (p.ph - 0.5);
    order[i] = i;
  }
  order.sort((a, b) => keys[a]! - keys[b]!);
  let nGrape = 0;
  for (let i = 0; i < points.length; i++) nGrape += inGrape[i]!;
  let g = 0;
  let r = 0;
  for (let k = 0; k < order.length; k++) {
    const i = order[k]!;
    ranks[i] = inGrape[i] ? g++ / Math.max(1, nGrape) : r++ / Math.max(1, points.length - nGrape);
  }
}

/** Cuánto está encendido un punto (0 a 1): entra en un tramo corto alrededor de su turno, con un suavizado. */
export function pointGlow(rank: number, progress: number): number {
  const soft = 0.01 + BLUR * 0.12;
  const d = (progress * (1 + soft) - rank) / soft;
  if (d >= 1) return 1;
  if (d <= 0) return 0;
  return d * d * (3 - 2 * d);
}

/**
 * En vivo: el puesto fijo de cada punto en el encendido (0 = el primero), del centro hacia afuera con algo de azar,
 * como la espiral de la app mobile. Se encienden los puntos con puesto menor que \`litCount\`.
 */
export function liveRanks(points: SpiralPoint[]): Uint32Array {
  const rnd = seeded(9);
  const order = points.map((p, i) => ({ i, k: p.r * (SPIRAL_SIZE / 2) + rnd() * 29 })).sort((a, b) => a.k - b.k);
  const ranks = new Uint32Array(points.length);
  order.forEach((o, rank) => {
    ranks[o.i] = rank;
  });
  return ranks;
}

/** Cuántos puntos van encendidos: la parte vendida del aforo (sin aforo o sin dato, ninguno). */
export function litCount(points: number, sold: number | null, capacity: number | null): number {
  return Math.round(points * soldShare(sold, capacity));
}

/** La parte vendida del aforo, entre 0 y 1 (sin aforo o sin dato, nada encendido). */
export function soldShare(sold: number | null, capacity: number | null): number {
  if (sold === null || !capacity || capacity <= 0) return 0;
  return Math.min(1, Math.max(0, sold / capacity));
}
