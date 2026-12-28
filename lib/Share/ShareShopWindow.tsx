"use client";

import * as React from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "../utils/cn";
import { ProductLockup, ShareDotField } from "./ProductLockup";
import type { MalbecProduct } from "./products";

export interface ShareShopWindowProps extends Omit<React.HTMLAttributes<HTMLElement>, "onClick"> {
  from: MalbecProduct;
  to: MalbecProduct;
  /** `offer`: opens the share (footer with an arrow). `shared`: the link is made (sealed lockup, no arrow). */
  state: "offer" | "shared";
  label: React.ReactNode;
  /** `shared`: a second line, usually when and by whom. */
  detail?: React.ReactNode;
  /** Without it, the window is only a state (a `div`, not a button). */
  onClick?: () => void;
}

/**
 * The shop window of a share: the lockup at 58px over the dot field, with a footer that says what it
 * is. The same piece offers the link and shows it made; only the lockup's state and the footer change
 * (Isa, 26-27/08/2026). 58px is where the lockup reads as "this app → that app" and not as two blots.
 *
 * `shared` uses the settled lockup, not the animated one: the link is old, and replaying it every time
 * the panel opens would announce something from a month ago as new. No arrow there: nothing is
 * promised. It can still be clickable (to share again), with the same hover shadow as the offer.
 */
export function ShareShopWindow({ from, to, state, label, detail, onClick, className, ...rest }: ShareShopWindowProps) {
  const Root = onClick ? "button" : "div";
  return (
    <Root
      data-slot="share-shop-window"
      data-state={state}
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={cn(
        "ui:malbec-font-sans ui:flex ui:w-full ui:flex-col ui:overflow-hidden ui:rounded-xl ui:border ui:border-background-300 ui:bg-background-200 ui:text-left",
        onClick &&
          "ui:cursor-pointer ui:transition-shadow ui:outline-none ui:hover:shadow-[0_6px_18px_rgba(0,0,0,0.08)] ui:focus-visible:ring-2 ui:focus-visible:ring-focus ui:focus-visible:ring-offset-2 ui:focus-visible:ring-offset-background-100",
        className,
      )}
      {...rest}
    >
      {/* A column, not a block: a <button> centres its content, so stretched by its container it
          showed a strip of the band under the footer. Here the band takes the extra height. */}
      <span className="ui:relative ui:grid ui:min-h-24 ui:flex-1 ui:place-items-center">
        <ShareDotField />
        <ProductLockup from={from} to={to} size={58} state={state === "shared" ? "settled" : "idle"} />
      </span>
      {/* The footer is one token lighter than the band (100 over 200): the change of tone separates the
          window from the action, no divider needed. */}
      {state === "offer" ? (
        <span className="ui:flex ui:h-10 ui:items-center ui:gap-2 ui:bg-background-100 ui:px-3">
          <span className="ui:flex-1 ui:text-[12px] ui:text-malbec-ink">{label}</span>
          <ArrowRight aria-hidden className="ui:size-[15px] ui:shrink-0 ui:text-malbec-icon" />
        </span>
      ) : (
        <span className="ui:block ui:bg-background-100 ui:px-3 ui:py-2">
          <span className="ui:block ui:text-[12px] ui:font-medium ui:leading-[17px] ui:text-malbec-ink">{label}</span>
          {detail && (
            <span className="ui:mt-px ui:block ui:text-[10.5px] ui:leading-[15px] ui:text-malbec-muted-text">
              {detail}
            </span>
          )}
        </span>
      )}
    </Root>
  );
}
