"use client";

import { DropdownMenu } from "radix-ui";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./icon";
import { Kbd } from "./kbd";

export const Menu = DropdownMenu.Root;
export const MenuTrigger = DropdownMenu.Trigger;

const panel = "z-50 min-w-44 animate-pop overflow-hidden rounded-lg border border-border bg-surface p-1 shadow-overlay";

export const MenuContent = ({
  children,
  align = "end",
  className,
}: {
  children: ReactNode;
  align?: "start" | "center" | "end";
  className?: string;
}) => (
  <DropdownMenu.Portal>
    <DropdownMenu.Content align={align} sideOffset={6} className={cn(panel, className)}>
      {children}
    </DropdownMenu.Content>
  </DropdownMenu.Portal>
);

const item = cn(
  "flex h-8 cursor-default items-center gap-2 rounded-md px-2 text-sm text-fg outline-none select-none",
  "data-[disabled]:opacity-50 data-[highlighted]:bg-surface-2",
);

type MenuItemProps = {
  icon?: IconName;
  children: ReactNode;
  onSelect?: () => void;
  shortcut?: string[];
  tone?: "default" | "danger";
  disabled?: boolean;
};

export const MenuItem = ({ icon, children, onSelect, shortcut, tone, disabled }: MenuItemProps) => (
  <DropdownMenu.Item
    onSelect={onSelect}
    disabled={disabled}
    className={cn(item, tone === "danger" && "text-danger data-[highlighted]:bg-danger-soft")}
  >
    {icon && <Icon name={icon} size={15} className={tone === "danger" ? "" : "text-fg-muted"} />}
    <span className="flex-1 truncate">{children}</span>
    {shortcut && <Kbd keys={shortcut} />}
  </DropdownMenu.Item>
);

type MenuRadioProps<T extends string> = {
  value: T;
  onValueChange: (value: T) => void;
  options: { value: T; label: string; icon?: IconName }[];
};

export const MenuRadioGroup = <T extends string>({ value, onValueChange, options }: MenuRadioProps<T>) => (
  <DropdownMenu.RadioGroup value={value} onValueChange={(next) => onValueChange(next as T)}>
    {options.map((option) => (
      <DropdownMenu.RadioItem key={option.value} value={option.value} className={item}>
        {option.icon && <Icon name={option.icon} size={15} className="text-fg-muted" />}
        <span className="flex-1">{option.label}</span>
        <DropdownMenu.ItemIndicator>
          <Icon name="check" size={14} />
        </DropdownMenu.ItemIndicator>
      </DropdownMenu.RadioItem>
    ))}
  </DropdownMenu.RadioGroup>
);

export const MenuLabel = ({ children }: { children: ReactNode }) => (
  <DropdownMenu.Label className="px-2 pt-1.5 pb-1 text-2xs font-medium tracking-wide text-fg-subtle uppercase">
    {children}
  </DropdownMenu.Label>
);

export const MenuSeparator = () => <DropdownMenu.Separator className="-mx-1 my-1 h-px bg-border" />;
