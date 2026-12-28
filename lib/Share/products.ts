import type { CSSProperties } from "react";

/** The apps of the Malbec suite that can share with each other. */
export type MalbecProduct = "live" | "artist" | "booking" | "records" | "publishing";

export const MALBEC_PRODUCTS: readonly MalbecProduct[] = ["live", "artist", "booking", "records", "publishing"];

/** Brand names: they name the icon for screen readers and are never translated. */
export const PRODUCT_NAMES: Record<MalbecProduct, string> = {
  live: "Malbec Live",
  artist: "Malbec Artist",
  booking: "Malbec Booking",
  records: "Malbec Records",
  publishing: "Malbec Publishing",
};

/**
 * The two products of a share as CSS variables, so the lockup, the comet and the hand-drawn circle
 * read their colours from the tokens (`--color-malbec-product-*`) and never from a hex.
 */
export function productVars(from: MalbecProduct, to: MalbecProduct): CSSProperties {
  return {
    "--malbec-share-from": `var(--color-malbec-product-${from})`,
    "--malbec-share-from-hue": `var(--color-malbec-product-${from}-hue)`,
    "--malbec-share-to": `var(--color-malbec-product-${to})`,
    "--malbec-share-to-hue": `var(--color-malbec-product-${to}-hue)`,
  } as CSSProperties;
}
