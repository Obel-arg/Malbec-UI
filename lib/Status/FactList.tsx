import type * as React from "react";
import { cn } from "../utils/cn";

export interface Fact {
  label: React.ReactNode;
  value: React.ReactNode;
}

export interface FactListProps extends Omit<React.HTMLAttributes<HTMLDListElement>, "children"> {
  items: Fact[];
}

/** Label / value pairs in two columns, value aligned right with tabular figures. */
export function FactList({ items, className, ...rest }: FactListProps) {
  if (items.length === 0) return null;
  return (
    <dl
      data-slot="fact-list"
      className={cn("ui:malbec-font-sans ui:m-0 ui:grid ui:grid-cols-2 ui:gap-x-4 ui:gap-y-1 ui:text-sm", className)}
      {...rest}
    >
      {items.map((item, i) => (
        <div key={i} className="ui:contents">
          <dt className="ui:text-malbec-muted-text">{item.label}</dt>
          <dd className="ui:m-0 ui:text-right ui:text-foreground ui:tabular-nums">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
