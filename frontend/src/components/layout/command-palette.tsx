"use client";

import { Command } from "cmdk";
import { Dialog as DialogPrimitive } from "radix-ui";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/ui/icon";
import { Kbd } from "@/components/ui/kbd";
import { useProjects } from "@/features/projects/api";
import { useTodos } from "@/features/todos/api";
import { useExport } from "@/features/insights/api";
import { useLogout, useThemePreference } from "@/features/auth/api";
import { NAV_ITEMS, SETTINGS_ITEM } from "./nav";
import { useUi } from "./ui-store";

const Item = ({
  icon,
  children,
  onSelect,
  shortcut,
  value,
  meta,
}: {
  icon: IconName;
  children: ReactNode;
  onSelect: () => void;
  shortcut?: string[];
  value?: string;
  meta?: ReactNode;
}) => (
  <Command.Item
    value={value}
    onSelect={onSelect}
    className="flex h-9 cursor-default items-center gap-3 rounded-md px-2.5 text-sm text-fg-muted select-none data-[selected=true]:bg-surface-2 data-[selected=true]:text-fg"
  >
    <Icon name={icon} size={16} className="text-fg-subtle" />
    <span className="flex-1 truncate">{children}</span>
    {meta}
    {shortcut && <Kbd keys={shortcut} />}
  </Command.Item>
);

const Group = ({ heading, children }: { heading: string; children: ReactNode }) => (
  <Command.Group
    heading={heading}
    className="px-1.5 py-1 [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-2xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:tracking-wide [&_[cmdk-group-heading]]:text-fg-subtle [&_[cmdk-group-heading]]:uppercase"
  >
    {children}
  </Command.Group>
);

/** ⌘K: jump anywhere, find a task, or run a command, without the mouse. */
export const CommandPalette = () => {
  const open = useUi((state) => state.paletteOpen);
  const setOpen = useUi((state) => state.setPaletteOpen);
  const setQuickAddOpen = useUi((state) => state.setQuickAddOpen);
  const setShortcutsOpen = useUi((state) => state.setShortcutsOpen);
  const [search, setSearch] = useState("");
  const router = useRouter();
  const { setTheme, resolvedTheme } = useThemePreference();
  const { data: projects = [] } = useProjects();
  const { data: todos = [] } = useTodos({ status: "todo" });
  const exportCsv = useExport();
  const logout = useLogout();

  const run = (action: () => void) => {
    setOpen(false);
    setSearch("");
    action();
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-40 animate-in bg-overlay" />
        <DialogPrimitive.Content className="fixed top-[14vh] left-1/2 z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 animate-pop overflow-hidden rounded-lg border border-border bg-surface shadow-overlay">
          <DialogPrimitive.Title className="sr-only">Command palette</DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">
            Search pages, projects and tasks, or run a command
          </DialogPrimitive.Description>
          <Command loop label="Command palette">
            <div className="flex items-center gap-2.5 border-b border-border px-4">
              <Icon name="search" size={16} className="text-fg-subtle" />
              <Command.Input
                value={search}
                onValueChange={setSearch}
                placeholder="Search or jump to…"
                className="h-12 flex-1 bg-transparent text-base outline-none placeholder:text-fg-subtle"
              />
              <Kbd keys={["esc"]} />
            </div>
            <Command.List className="max-h-[min(60vh,420px)] overflow-y-auto overscroll-contain py-1">
              <Command.Empty className="px-4 py-10 text-center text-sm text-fg-muted">
                Nothing matches “{search}”.
              </Command.Empty>

              <Group heading="Create">
                <Item icon="add" shortcut={["C"]} onSelect={() => run(() => setQuickAddOpen(true))}>
                  New task
                </Item>
                <Item icon="habits" onSelect={() => run(() => router.push("/habits?new=1"))}>
                  New habit
                </Item>
                <Item icon="focus" onSelect={() => run(() => router.push("/focus"))}>
                  Start a focus session
                </Item>
                <Item icon="health" onSelect={() => run(() => router.push("/health?log=1"))}>
                  Log health entry
                </Item>
              </Group>

              <Group heading="Go to">
                {[...NAV_ITEMS, SETTINGS_ITEM].map((item) => (
                  <Item
                    key={item.href}
                    icon={item.icon}
                    shortcut={["G", item.shortcut.toUpperCase()]}
                    onSelect={() => run(() => router.push(item.href))}
                  >
                    {item.label}
                  </Item>
                ))}
              </Group>

              {projects.length > 0 && (
                <Group heading="Projects">
                  {projects.map((project) => (
                    <Item
                      key={project.id}
                      value={`project ${project.name} ${project.key}`}
                      icon="board"
                      meta={<span className="font-mono text-2xs text-fg-subtle">{project.key}</span>}
                      onSelect={() => run(() => router.push(`/projects/${project.id}`))}
                    >
                      {project.name}
                    </Item>
                  ))}
                </Group>
              )}

              {search.length > 1 && todos.length > 0 && (
                <Group heading="Tasks">
                  {todos.slice(0, 50).map((todo) => (
                    <Item
                      key={todo.id}
                      value={`task ${todo.title} ${todo.tags.join(" ")}`}
                      icon="todos"
                      onSelect={() => run(() => router.push(`/todos?task=${todo.id}`))}
                    >
                      {todo.title}
                    </Item>
                  ))}
                </Group>
              )}

              <Group heading="Preferences">
                <Item
                  icon={resolvedTheme === "dark" ? "sun" : "moon"}
                  onSelect={() => run(() => setTheme(resolvedTheme === "dark" ? "light" : "dark"))}
                >
                  Switch to {resolvedTheme === "dark" ? "light" : "dark"} theme
                </Item>
                <Item icon="command" shortcut={["?"]} onSelect={() => run(() => setShortcutsOpen(true))}>
                  Keyboard shortcuts
                </Item>
                <Item icon="download" onSelect={() => run(() => exportCsv.mutate("todos"))}>
                  Export tasks as CSV
                </Item>
                <Item icon="logout" onSelect={() => run(() => logout.mutate())}>
                  Sign out
                </Item>
              </Group>
            </Command.List>
          </Command>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};
