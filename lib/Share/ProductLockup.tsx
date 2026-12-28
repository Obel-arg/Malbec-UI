"use client";

import * as React from "react";
import { cn } from "../utils/cn";
import { ProductIcon } from "./ProductIcon";
import { productVars, type MalbecProduct } from "./products";

/*
 * Two products facing each other, joined by two orbits over the dot field. Ported from Malbec Live
 * (`share-artist-lockup.tsx`, approved by Isa 25-27/08/2026) with the origin no longer fixed to Live.
 *
 * The three constants are what make the drawing close, not taste:
 * - The gap is 1.15 × icon, so the lockup is 3.15 × icon: exactly the 315 × 100 viewBox of the
 *   orbits, which therefore stretch with `preserveAspectRatio="none"` without distorting, and the
 *   arcs start at the centre of each icon (x=50 and x=265).
 * - Below 40px the arcs flatten: the lens they enclose would read as an empty pill between tiles.
 * - The dot radius compensates for the size, so it measures the same on screen at any size.
 *
 * The keyframes live in styles.css (`[data-slot="product-lockup"]`).
 */

const FULL_BOW = { top: "M50 50 C 110 2, 205 2, 265 50", bottom: "M50 50 C 110 98, 205 98, 265 50" };
const FLAT_BOW = { top: "M50 50 C 110 33, 205 33, 265 50", bottom: "M50 50 C 110 67, 205 67, 265 50" };
/** From this size up the full arc is used, and the linked state can be drawn. */
const FULL_BOW_MIN_ICON = 40;
const DOT_RADIUS_AT_92 = 1.6;
const MID_X = 157.5;
const MID_Y = 50;
const GAP_RATIO = 1.15;

/** Where each tile's grey edge falls, in viewBox units: the comet paints that edge, not the icon's. */
const RING_INSET = 2.1;
const TILE_SPAN = 100 + RING_INSET * 2;
const RING_RADIUS = 12.9 + RING_INSET;
const FROM_X = -RING_INSET;
const TO_X = 215 - RING_INSET;
const FROM_EDGE = FROM_X + TILE_SPAN;
const TO_EDGE = TO_X;

/** How long the linking takes, from trigger to the drawn tick. */
export const LOCKUP_LINKED_MS = 3580;
/** When the tick appears: the moment the link is said. */
export const LOCKUP_TICK_MS = 3270;

function bezierAt(t: number, a: number, b: number, c: number, d: number): number {
  const u = 1 - t;
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
}

/** The visible stretch of a rail, from one tile's edge to the other's, sampled from the real curve. */
function bowMiddle(control: number, reverse: boolean) {
  const points: Array<[number, number]> = [];
  for (let i = 0; i <= 320; i += 1) {
    const t = i / 320;
    const x = bezierAt(t, 50, 110, 205, 265);
    if (x < FROM_EDGE || x > TO_EDGE) continue;
    points.push([x, bezierAt(t, 50, control, control, 50)]);
  }
  if (reverse) points.reverse();
  return {
    d: points.map(([x, y], i) => `${i ? "L" : "M"} ${x.toFixed(2)} ${y.toFixed(2)}`).join(" "),
    y0: points[0]![1],
    y1: points[points.length - 1]![1],
  };
}

/** A tile's edge, clockwise, entering and leaving through a point of its vertical side. */
function tileRing(x: number, y: number, fromRight: boolean): string {
  const x2 = x + TILE_SPAN;
  const top = -RING_INSET;
  const bottom = -RING_INSET + TILE_SPAN;
  const r = RING_RADIUS;
  return fromRight
    ? `L ${x2} ${bottom - r} A ${r} ${r} 0 0 1 ${x2 - r} ${bottom} L ${x + r} ${bottom} A ${r} ${r} 0 0 1 ${x} ${bottom - r} ` +
        `L ${x} ${top + r} A ${r} ${r} 0 0 1 ${x + r} ${top} L ${x2 - r} ${top} A ${r} ${r} 0 0 1 ${x2} ${top + r} L ${x2} ${y}`
    : `L ${x} ${top + r} A ${r} ${r} 0 0 1 ${x + r} ${top} L ${x2 - r} ${top} A ${r} ${r} 0 0 1 ${x2} ${top + r} ` +
        `L ${x2} ${bottom - r} A ${r} ${r} 0 0 1 ${x2 - r} ${bottom} L ${x + r} ${bottom} A ${r} ${r} 0 0 1 ${x} ${bottom - r} L ${x} ${y}`;
}

const TOP_MIDDLE = bowMiddle(2, false);
const BOTTOM_MIDDLE = bowMiddle(98, true);

/** The comet's route in one stroke: origin edge → top rail → destination edge. */
const LINK_ROUTE = `M ${FROM_EDGE} ${TOP_MIDDLE.y0} ${tileRing(FROM_X, TOP_MIDDLE.y0, true)} ${TOP_MIDDLE.d.replace(/^M /, "L ")} ${tileRing(TO_X, TOP_MIDDLE.y1, false)}`;

function dotRadius(icon: number): number {
  return (DOT_RADIUS_AT_92 * 92) / icon;
}

function OrbitRails({ icon }: { icon: number }) {
  const bow = icon >= FULL_BOW_MIN_ICON ? FULL_BOW : FLAT_BOW;
  const r = dotRadius(icon);
  return (
    <svg
      aria-hidden
      className="ui:pointer-events-none ui:absolute ui:inset-0 ui:z-0 ui:h-full ui:w-full ui:overflow-visible"
      preserveAspectRatio="none"
      viewBox="0 0 315 100"
    >
      {[bow.top, bow.bottom].map((d) => (
        <path key={d} data-slot="product-lockup-rail" d={d} fill="none" vectorEffect="non-scaling-stroke" />
      ))}
      {/* Two dots travel continuously, each at its own speed and in opposite directions: the restart
          happens behind the icons, so it never reads as a loop. */}
      <circle data-slot="product-lockup-orbit" data-orbit="a" style={{ offsetPath: `path("${bow.top}")`, r }} />
      <circle data-slot="product-lockup-orbit" data-orbit="b" style={{ offsetPath: `path("${bow.bottom}")`, r }} />
    </svg>
  );
}

/**
 * The linking layer, above the tiles because it paints their edges. Ids come from `useId`: the
 * gradients are referenced by `url(#…)`, which is global to the document.
 */
function LinkedOverlay({ id }: { id: string }) {
  const route = `${id}-route`;
  const badge = `${id}-badge`;
  const blur = `${id}-blur`;
  return (
    <svg
      aria-hidden
      className="ui:pointer-events-none ui:absolute ui:inset-0 ui:z-20 ui:h-full ui:w-full ui:overflow-visible"
      preserveAspectRatio="none"
      viewBox="0 0 315 100"
    >
      <defs>
        <linearGradient gradientUnits="userSpaceOnUse" id={route} x1={FROM_EDGE} x2={TO_EDGE}>
          <stop offset="0" style={{ stopColor: "var(--malbec-share-from)" }} />
          <stop offset="1" style={{ stopColor: "var(--malbec-share-to)" }} />
        </linearGradient>
        <linearGradient gradientUnits="userSpaceOnUse" id={badge} x1={MID_X - 11.5} x2={MID_X + 11.5}>
          <stop offset="0" style={{ stopColor: "var(--malbec-share-from)" }} />
          <stop offset="1" style={{ stopColor: "var(--malbec-share-to)" }} />
        </linearGradient>
        <filter height="900%" id={blur} width="900%" x="-400%" y="-400%">
          <feGaussianBlur stdDeviation="1.7" />
        </filter>
      </defs>

      <path
        data-slot="product-lockup-paint"
        data-rail="bottom"
        d={BOTTOM_MIDDLE.d}
        pathLength="100"
        stroke={`url(#${route})`}
        vectorEffect="non-scaling-stroke"
      />
      <path
        data-slot="product-lockup-paint"
        d={LINK_ROUTE}
        pathLength="100"
        stroke={`url(#${route})`}
        vectorEffect="non-scaling-stroke"
      />
      <path
        data-slot="product-lockup-trail"
        d={LINK_ROUTE}
        pathLength="100"
        stroke={`url(#${route})`}
        vectorEffect="non-scaling-stroke"
      />
      <circle data-slot="product-lockup-aura" filter={`url(#${blur})`} style={{ offsetPath: `path("${LINK_ROUTE}")` }} />
      <circle data-slot="product-lockup-comet" style={{ offsetPath: `path("${LINK_ROUTE}")` }} />

      {/* The seal sits in the gap the two orbits leave: nothing just painted runs through there. */}
      <g data-slot="product-lockup-stamp">
        <circle cx={MID_X} cy={MID_Y} r="13.6" style={{ fill: "var(--color-background-200)" }} />
        <circle cx={MID_X} cy={MID_Y} fill={`url(#${badge})`} r="11.6" />
        <path
          data-slot="product-lockup-tick"
          d="M 152.6 50.4 L 155.9 53.8 L 162.4 46.4"
          pathLength="20"
          vectorEffect="non-scaling-stroke"
        />
      </g>
    </svg>
  );
}

/** The dot field behind the lockup, faded downwards so it doesn't compete with what comes below. */
export function ShareDotField({ className }: { className?: string }) {
  return <div aria-hidden data-slot="share-dot-field" className={cn("ui:absolute ui:inset-0", className)} />;
}

export type ProductLockupState = "idle" | "linked" | "settled";

export interface ProductLockupProps extends React.HTMLAttributes<HTMLSpanElement> {
  from: MalbecProduct;
  to: MalbecProduct;
  /** Side of each icon in px; the whole geometry follows. Don't go under 22px: the icons become blots. */
  size?: number;
  /**
   * `idle`: the orbits travel. `linked`: the link just happened, so the colour runs along the edges and
   * the rail and the seal lands (once, and it stays). `settled`: the link is old; the final frame without
   * the choreography. `linked` and `settled` need 40px or more.
   */
  state?: ProductLockupState;
}

/** Two products facing each other, joined by two orbits. */
export function ProductLockup({ from, to, size = 92, state = "idle", className, style, ...rest }: ProductLockupProps) {
  const id = `malbec-share-${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const showLinked = state !== "idle" && size >= FULL_BOW_MIN_ICON;
  return (
    <span
      data-slot="product-lockup"
      data-state={showLinked ? state : "idle"}
      className={cn("ui:relative ui:inline-flex", className)}
      style={{ width: size * (2 + GAP_RATIO), height: size, ...productVars(from, to), ...style }}
      {...rest}
    >
      <OrbitRails icon={size} />
      <Tile product={from} size={size} />
      <span aria-hidden className="ui:shrink-0" style={{ width: size * GAP_RATIO }} />
      <Tile product={to} size={size} />
      {showLinked && <LinkedOverlay id={id} />}
    </span>
  );
}

/**
 * The tile of each icon: the radius comes from the SVG itself (134 / 1038 = 12.91%), in percent so it
 * holds at any size. The two embossed layers, in the system's order: white light glued to the piece,
 * grey edge outside.
 */
function Tile({ product, size }: { product: MalbecProduct; size: number }) {
  return (
    <span
      className="ui:relative ui:z-10 ui:block ui:bg-background-200 ui:shadow-[0_0_0_1px_white,0_0_0_2.5px_var(--color-background-300)] ui:dark:shadow-[0_0_0_1px_var(--color-background-300),0_0_0_2.5px_var(--color-background-200)]"
      style={{ width: size, height: size, borderRadius: "12.91%" }}
    >
      <ProductIcon product={product} size={size} />
    </span>
  );
}
