"use client";

import { Select as SelectPrimitive } from "radix-ui";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";

export type SelectOption<T extends string> = {
  value: T;
  label: string;
  /** Leading mark: a coloured dot, an avatar, an icon. */
  prefix?: ReactNode;
};

type SelectProps<T extends string> = {
  id?: string;
  value: T | undefined;
  onValueChange: (value: T) => void;
  options: SelectOption<T>[];
  placeholder?: string;
  className?: string;
  size?: "sm" | "md";
  disabled?: boolean;
  "aria-label"?: string;
  invalid?: boolean;
};

/** A styled, keyboard-friendly select built on Radix. */
export const Select = <T extends string>({
  id,
  value,
  onValueChange,
  options,
  placeholder = "Select…",
  className,
  size = "md",
  disabled,
  invalid,
  ...rest
}: SelectProps<T>) => (
  <SelectPrimitive.Root value={value} onValueChange={(next) => onValueChange(next as T)} disabled={disabled}>
    <SelectPrimitive.Trigger
      id={id}
      aria-label={rest["aria-label"]}
      aria-invalid={invalid || undefined}
      className={cn(
        "inline-flex w-full items-center justify-between gap-2 rounded-md border border-border-strong bg-surface px-2.5 text-left text-sm text-fg",
        "transition-[border-color,box-shadow] duration-150 hover:border-fg-subtle/60",
        "focus-visible:border-accent focus-visible:ring-3 focus-visible:ring-accent-soft focus-visible:outline-none",
        "disabled:opacity-60 aria-invalid:border-danger data-[placeholder]:text-fg-subtle",
        size === "sm" ? "h-7 text-xs" : "h-8",
        className,
      )}
    >
      <span className="flex min-w-0 items-center gap-2 truncate">
        <SelectPrimitive.Value placeholder={placeholder} />
      </span>
      <SelectPrimitive.Icon>
        <Icon name="chevronDown" size={14} className="text-fg-subtle" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        position="popper"
        sideOffset={4}
        className="z-50 max-h-72 min-w-[var(--radix-select-trigger-width)] animate-pop overflow-hidden rounded-lg border border-border bg-surface shadow-overlay"
      >
        <SelectPrimitive.Viewport className="p-1">
          {options.map((option) => (
            <SelectPrimitive.Item
              key={option.value}
              value={option.value}
              className="relative flex h-8 cursor-default items-center gap-2 rounded-md pr-8 pl-2 text-sm outline-none select-none data-[highlighted]:bg-surface-2"
            >
              {option.prefix}
              <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
              <SelectPrimitive.ItemIndicator className="absolute right-2">
                <Icon name="check" size={14} />
              </SelectPrimitive.ItemIndicator>
            </SelectPrimitive.Item>
          ))}
        </SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  </SelectPrimitive.Root>
);
