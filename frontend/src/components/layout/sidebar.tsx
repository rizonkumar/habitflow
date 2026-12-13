"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { Icon } from "@/components/ui/icon";
import { Kbd } from "@/components/ui/kbd";
import { Avatar } from "@/components/ui/avatar";
import { Logo, LogoMark } from "@/components/brand/logo";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuLabel,
  MenuRadioGroup,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";
import { Tooltip } from "@/components/ui/tooltip";
import { useSession } from "@/features/auth/session-store";
import { THEME_OPTIONS, useLogout, useThemePreference } from "@/features/auth/api";
import { useProjects } from "@/features/projects/api";
import { useStreak } from "@/features/insights/api";
import { useMounted } from "@/hooks/use-mounted";
import { NAV_ITEMS, SETTINGS_ITEM, isActive, type NavItem } from "./nav";
import { useUi } from "./ui-store";
import { useRouter } from "next/navigation";

const NavLink = ({ item, collapsed, onNavigate }: { item: NavItem; collapsed: boolean; onNavigate?: () => void }) => {
  const pathname = usePathname();
  const active = isActive(pathname, item.href);
  const link = (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group flex h-8 items-center gap-2.5 rounded-md px-2 text-sm transition-colors duration-150",
        active ? "bg-surface-3 font-medium text-fg" : "text-fg-muted hover:bg-surface-2 hover:text-fg",
        collapsed && "justify-center px-0",
      )}
    >
      <Icon name={item.icon} size={16} className={active ? "text-fg" : "text-fg-subtle group-hover:text-fg-muted"} />
      {!collapsed && <span className="truncate">{item.label}</span>}
    </Link>
  );
  if (!collapsed) return link;
  return (
    <Tooltip
      side="right"
      content={
        <span className="flex items-center gap-2">
          {item.label}
          <Kbd keys={["G", item.shortcut.toUpperCase()]} />
        </span>
      }
    >
      {link}
    </Tooltip>
  );
};

const ProjectLinks = ({ onNavigate }: { onNavigate?: () => void }) => {
  const pathname = usePathname();
  const { data: projects, isPending } = useProjects();
  if (isPending) {
    return (
      <div className="grid gap-1 px-2" aria-hidden>
        {[70, 55, 62].map((w) => (
          <div key={w} className="h-6 rounded bg-surface-2" style={{ width: `${w}%` }} />
        ))}
      </div>
    );
  }
  if (!projects?.length) return null;
  return (
    <ul className="grid gap-px">
      {projects.slice(0, 8).map((project) => {
        const href = `/projects/${project.id}`;
        const active = isActive(pathname, href);
        return (
          <li key={project.id}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-7 items-center gap-2.5 rounded-md px-2 text-sm transition-colors duration-150",
                active ? "bg-surface-3 text-fg" : "text-fg-muted hover:bg-surface-2 hover:text-fg",
              )}
            >
              <span className="flex h-4 min-w-7 items-center justify-center rounded-sm bg-surface-3 px-1 font-mono text-[9.5px] font-medium tracking-wide text-fg-muted">
                {project.key}
              </span>
              <span className="truncate">{project.name}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
};

const StreakChip = ({ collapsed }: { collapsed: boolean }) => {
  const { data: streak } = useStreak();
  if (!streak) return null;
  const label = `${streak.currentStreak}-day streak`;
  const chip = (
    <Link
      href="/dashboard"
      className={cn(
        "flex h-8 items-center gap-2 rounded-md px-2 text-xs text-fg-muted hover:bg-surface-2",
        collapsed && "justify-center px-0",
      )}
    >
      <Icon name="streak" size={15} className={streak.currentStreak > 0 ? "text-accent" : "text-fg-subtle"} />
      {!collapsed && (
        <span>
          <span className="font-medium text-fg tabular-nums">{streak.currentStreak}</span> day streak
        </span>
      )}
    </Link>
  );
  return collapsed ? (
    <Tooltip side="right" content={label}>
      {chip}
    </Tooltip>
  ) : (
    chip
  );
};

const UserMenu = ({ collapsed }: { collapsed: boolean }) => {
  const user = useSession((state) => state.user);
  const { theme, setTheme } = useThemePreference();
  const mounted = useMounted();
  const logout = useLogout();
  const router = useRouter();
  const setShortcutsOpen = useUi((state) => state.setShortcutsOpen);
  if (!user) return null;
  return (
    <Menu>
      <MenuTrigger asChild>
        <button
          type="button"
          className={cn(
            "flex h-10 w-full items-center gap-2.5 rounded-md px-2 text-left transition-colors hover:bg-surface-2 data-[state=open]:bg-surface-2",
            collapsed && "justify-center px-0",
          )}
          aria-label="Account menu"
        >
          <Avatar name={user.name} />
          {!collapsed && (
            <span className="grid min-w-0 flex-1 leading-4">
              <span className="truncate text-sm font-medium">{user.name}</span>
              <span className="truncate text-2xs text-fg-subtle">{user.email}</span>
            </span>
          )}
        </button>
      </MenuTrigger>
      <MenuContent align="start" className="w-56">
        <MenuLabel>Theme</MenuLabel>
        {mounted && <MenuRadioGroup value={theme} onValueChange={setTheme} options={THEME_OPTIONS} />}
        <MenuSeparator />
        <MenuItem icon="settings" onSelect={() => router.push("/settings")} shortcut={["G", "S"]}>
          Settings
        </MenuItem>
        <MenuItem icon="command" onSelect={() => setShortcutsOpen(true)} shortcut={["?"]}>
          Keyboard shortcuts
        </MenuItem>
        <MenuSeparator />
        <MenuItem icon="logout" onSelect={() => logout.mutate()}>
          Sign out
        </MenuItem>
      </MenuContent>
    </Menu>
  );
};

/** The sidebar body, shared by the desktop rail and the mobile drawer. */
export const SidebarContent = ({ collapsed = false, onNavigate }: { collapsed?: boolean; onNavigate?: () => void }) => {
  const setPaletteOpen = useUi((state) => state.setPaletteOpen);
  const setQuickAddOpen = useUi((state) => state.setQuickAddOpen);
  return (
    <div className="flex h-full flex-col">
      <div className={cn("flex h-12 items-center px-3", collapsed && "justify-center px-0")}>
        <Link href="/dashboard" onClick={onNavigate} aria-label="HabitFlow home">
          {collapsed ? <LogoMark size={22} /> : <Logo />}
        </Link>
      </div>

      <div className={cn("grid gap-1 px-2 pb-2", collapsed && "px-2")}>
        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            setPaletteOpen(true);
          }}
          className={cn(
            "flex h-8 items-center gap-2 rounded-md border border-border bg-surface px-2 text-sm text-fg-subtle transition-colors hover:border-border-strong hover:text-fg-muted",
            collapsed && "justify-center px-0",
          )}
          aria-label="Search and commands"
        >
          <Icon name="search" size={15} />
          {!collapsed && (
            <>
              <span className="flex-1 text-left">Search…</span>
              <Kbd keys={["mod", "K"]} />
            </>
          )}
        </button>
        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            setQuickAddOpen(true);
          }}
          className={cn(
            "flex h-8 items-center gap-2 rounded-md px-2 text-sm text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg",
            collapsed && "justify-center px-0",
          )}
          aria-label="New task"
        >
          <Icon name="add" size={16} className="text-fg-subtle" />
          {!collapsed && (
            <>
              <span className="flex-1 text-left">New task</span>
              <Kbd keys={["C"]} />
            </>
          )}
        </button>
      </div>

      <nav aria-label="Main" className="min-h-0 flex-1 overflow-y-auto px-2">
        <ul className="grid gap-px">
          {NAV_ITEMS.map((item) => (
            <li key={item.href}>
              <NavLink item={item} collapsed={collapsed} onNavigate={onNavigate} />
            </li>
          ))}
        </ul>
        {!collapsed && (
          <div className="mt-5">
            <p className="px-2 pb-1.5 text-2xs font-medium tracking-[0.06em] text-fg-subtle uppercase">Your projects</p>
            <ProjectLinks onNavigate={onNavigate} />
          </div>
        )}
      </nav>

      <div className="grid gap-1 border-t border-border p-2">
        <StreakChip collapsed={collapsed} />
        <NavLink item={SETTINGS_ITEM} collapsed={collapsed} onNavigate={onNavigate} />
        <UserMenu collapsed={collapsed} />
      </div>
    </div>
  );
};
