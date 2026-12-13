"use client";

import { ToggleGroup } from "radix-ui";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./icon";

type SegmentedProps<T extends string> = {
  value: T;
  onValueChange: (value: T) => void;
  options: { value: T; label: string; icon?: IconName; hideLabel?: boolean }[];
  "aria-label": string;
  className?: string;
  size?: "sm" | "md";
};

/** A row of mutually exclusive choices (views, ranges, filters). */
export const Segmented = <T extends string>({
  value,
  onValueChange,
  options,
  className,
  size = "md",
  ...rest
}: SegmentedProps<T>) => (
  <ToggleGroup.Root
    type="single"
    value={value}
    onValueChange={(next) => next && onValueChange(next as T)}
    aria-label={rest["aria-label"]}
    className={cn(
      "inline-flex w-fit items-center gap-0.5 rounded-md border border-border bg-surface-2 p-0.5",
      className,
    )}
  >
    {options.map((option) => (
      <ToggleGroup.Item
        key={option.value}
        value={option.value}
        aria-label={option.hideLabel ? option.label : undefined}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-[5px] px-2 font-medium text-fg-muted transition-colors duration-150",
          "hover:text-fg data-[state=on]:bg-surface data-[state=on]:text-fg data-[state=on]:shadow-[0_0_0_1px_var(--border)]",
          size === "sm" ? "h-6 text-xs" : "h-7 text-xs",
        )}
      >
        {option.icon && <Icon name={option.icon} size={14} />}
        {!option.hideLabel && option.label}
      </ToggleGroup.Item>
    ))}
  </ToggleGroup.Root>
);
