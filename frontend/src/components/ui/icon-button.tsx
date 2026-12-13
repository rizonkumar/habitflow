import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./icon";
import { Tooltip } from "./tooltip";
import { Kbd } from "./kbd";

type IconButtonProps = ComponentProps<"button"> & {
  icon: IconName;
  /** Accessible name, also shown as the tooltip. */
  label: string;
  shortcut?: string[];
  size?: "sm" | "md";
  tone?: "default" | "danger";
};

/** A square, icon-only button that always carries a label and a tooltip. */
export const IconButton = ({
  icon,
  label,
  shortcut,
  size = "md",
  tone = "default",
  className,
  ...props
}: IconButtonProps) => (
  <Tooltip
    content={
      <span className="flex items-center gap-2">
        {label}
        {shortcut && <Kbd keys={shortcut} />}
      </span>
    }
  >
    <button
      type="button"
      aria-label={label}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-md text-fg-muted transition-colors duration-150",
        "hover:bg-surface-2 hover:text-fg disabled:pointer-events-none disabled:opacity-40",
        "data-[state=open]:bg-surface-2 data-[state=open]:text-fg",
        size === "sm" ? "size-7" : "size-8",
        tone === "danger" && "hover:bg-danger-soft hover:text-danger",
        className,
      )}
      {...props}
    >
      <Icon name={icon} size={size === "sm" ? 14 : 16} />
    </button>
  </Tooltip>
);
