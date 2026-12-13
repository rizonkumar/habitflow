import type { IconName } from "@/components/ui/icon";

export type NavItem = { href: string; label: string; icon: IconName; shortcut: string };

/** The app's main places, in sidebar order, with their "g" shortcuts. */
export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Home", icon: "home", shortcut: "d" },
  { href: "/todos", label: "My tasks", icon: "todos", shortcut: "t" },
  { href: "/calendar", label: "Calendar", icon: "calendar", shortcut: "c" },
  { href: "/habits", label: "Habits", icon: "habits", shortcut: "h" },
  { href: "/focus", label: "Focus", icon: "focus", shortcut: "f" },
  { href: "/health", label: "Health", icon: "health", shortcut: "e" },
  { href: "/projects", label: "Projects", icon: "board", shortcut: "p" },
];

export const SETTINGS_ITEM: NavItem = { href: "/settings", label: "Settings", icon: "settings", shortcut: "s" };

export const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);
