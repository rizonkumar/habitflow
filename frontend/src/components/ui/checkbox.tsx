"use client";

import { cn } from "@/lib/cn";
import { Icon } from "./icon";

type CheckProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
  className?: string;
};

/**
 * The round completion check used for todos. The hit area is 28px even
 * though the mark is 16px, so it is easy to tap.
 */
export const CompleteCheck = ({ checked, onCheckedChange, label, disabled, className }: CheckProps) => (
  <button
    type="button"
    role="checkbox"
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    onClick={(event) => {
      event.stopPropagation();
      onCheckedChange(!checked);
    }}
    className={cn(
      "group/check -m-1.5 inline-flex size-7 shrink-0 items-center justify-center rounded-md disabled:opacity-50",
      className,
    )}
  >
    <span
      className={cn(
        "flex size-4 items-center justify-center rounded-full border-[1.5px] transition-[background-color,border-color] duration-150",
        checked
          ? "border-accent bg-accent text-accent-fg"
          : "border-fg-subtle group-hover/check:border-accent group-hover/check:bg-accent-soft",
      )}
    >
      {checked && <Icon name="check" size={11} strokeWidth={2.6} />}
    </span>
  </button>
);
