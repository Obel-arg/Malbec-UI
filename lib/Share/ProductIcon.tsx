import type * as React from "react";
import { cn } from "../utils/cn";
import { PRODUCT_ICON_PATHS, PRODUCT_ICON_VIEWBOX } from "./product-icon-paths";
import { PRODUCT_NAMES, type MalbecProduct } from "./products";

export interface ProductIconProps extends Omit<React.SVGProps<SVGSVGElement>, "children"> {
  product: MalbecProduct;
  /** Side in px. */
  size?: number;
}

/**
 * The app icon of a product, painted with its token. `role="img"` with the brand name: in the lockup
 * the two icons are the only thing that says which products are linked.
 */
export function ProductIcon({ product, size = 32, className, style, ...rest }: ProductIconProps) {
  return (
    <svg
      role="img"
      aria-label={PRODUCT_NAMES[product]}
      data-slot="product-icon"
      data-product={product}
      viewBox={PRODUCT_ICON_VIEWBOX}
      width={size}
      height={size}
      fill="none"
      className={cn("ui:block", className)}
      style={{ color: `var(--color-malbec-product-${product})`, ...style }}
      {...rest}
    >
      {PRODUCT_ICON_PATHS[product].map((path, i) => (
        <path key={i} d={path.d} transform={path.transform} fill="currentColor" />
      ))}
    </svg>
  );
}
