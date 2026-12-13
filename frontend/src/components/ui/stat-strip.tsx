import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./icon";
import { Skeleton } from "./skeleton";

export type StatItem = {
  label: string;
  /** `undefined` or `null` while loading: a skeleton takes its place. */
  value: ReactNode;
  detail?: ReactNode;
  icon?: IconName;
  /** Colour for the icon, a CSS colour or variable. */
  tint?: string;
  /** A control or bar under the figure. */
  footer?: ReactNode;
};

/** A row of key figures in one bordered strip: two columns on phones, four from tablets up. */
export const StatStrip = ({ items, className }: { items: StatItem[]; className?: string }) => (
  <dl
    className={cn(
      "grid grid-cols-2 overflow-hidden rounded-lg border border-border bg-surface md:grid-cols-4",
      className,
    )}
  >
    {items.map((item, index) => (
      <div
        key={item.label}
        className={cn(
          "grid content-start gap-1 p-4",
          index % 2 === 1 && "border-l border-border",
          index >= 2 && "border-t border-border md:border-t-0",
          index === 2 && "md:border-l",
        )}
      >
        <dt className="flex items-center gap-1.5 text-xs text-fg-muted">
          {item.icon && <Icon name={item.icon} size={13} style={item.tint ? { color: item.tint } : undefined} />}
          {item.label}
        </dt>
        <dd className="text-2xl font-semibold tracking-tight tabular-nums">
          {item.value === undefined || item.value === null ? <Skeleton className="mt-1 h-7 w-14" /> : item.value}
        </dd>
        {item.detail && <dd className="truncate text-xs text-fg-subtle">{item.detail}</dd>}
        {item.footer && <dd className="mt-1.5">{item.footer}</dd>}
      </div>
    ))}
  </dl>
);
