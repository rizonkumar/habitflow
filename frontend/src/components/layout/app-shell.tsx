"use client";

import { Dialog as DialogPrimitive } from "radix-ui";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useHotkeys } from "@/hooks/use-hotkeys";
import { IconButton } from "@/components/ui/icon-button";
import { Logo } from "@/components/brand/logo";
import { Spinner } from "@/components/ui/spinner";
import { useSession } from "@/features/auth/session-store";
import { useSessionBootstrap } from "@/features/auth/api";
import { SidebarContent } from "./sidebar";
import { CommandPalette } from "./command-palette";
import { QuickAddDialog } from "./quick-add";
import { ShortcutsDialog } from "./shortcuts-dialog";
import { NAV_ITEMS, SETTINGS_ITEM } from "./nav";
import { useUi } from "./ui-store";
import Link from "next/link";

const useGlobalHotkeys = () => {
  const router = useRouter();
  const ui = useUi();
  const goTo = Object.fromEntries(
    [...NAV_ITEMS, SETTINGS_ITEM].map((item) => [`g ${item.shortcut}`, () => router.push(item.href)]),
  );
  useHotkeys({
    "mod+k": () => ui.setPaletteOpen(!ui.paletteOpen),
    c: () => ui.setQuickAddOpen(true),
    "[": () => ui.toggleSidebar(),
    "?": () => ui.setShortcutsOpen(true),
    ...goTo,
  });
};

const MobileNav = () => {
  const open = useUi((state) => state.mobileNavOpen);
  const setOpen = useUi((state) => state.setMobileNavOpen);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname, setOpen]);
  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-40 animate-in bg-overlay lg:hidden" />
        <DialogPrimitive.Content className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] border-r border-border bg-bg shadow-overlay lg:hidden">
          <DialogPrimitive.Title className="sr-only">Navigation</DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">Main navigation</DialogPrimitive.Description>
          <SidebarContent onNavigate={() => setOpen(false)} />
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};

/** Sends signed-out visitors to /login, remembering where they were going. */
const useAuthRedirect = (status: string) => {
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    if (status === "anonymous") router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [status, router, pathname]);
};

export const AppShell = ({ children }: { children: ReactNode }) => {
  const status = useSessionBootstrap();
  const authenticated = useSession((state) => state.status === "authenticated");
  const collapsed = useUi((state) => state.sidebarCollapsed);
  const setMobileNavOpen = useUi((state) => state.setMobileNavOpen);
  useAuthRedirect(status);
  useGlobalHotkeys();

  if (!authenticated) {
    return (
      <div className="flex min-h-dvh items-center justify-center" role="status" aria-live="polite">
        <span className="flex items-center gap-2.5 text-sm text-fg-muted">
          <Spinner /> Opening your workspace…
        </span>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-surface focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <aside
        className={cn(
          "sticky top-0 hidden h-dvh shrink-0 border-r border-border bg-bg transition-[width] duration-200 ease-out lg:block",
          collapsed ? "w-[52px]" : "w-60",
        )}
      >
        <SidebarContent collapsed={collapsed} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-12 items-center gap-2 border-b border-border bg-bg/90 px-3 backdrop-blur lg:hidden">
          <IconButton icon="menu" label="Open navigation" onClick={() => setMobileNavOpen(true)} />
          <Link href="/dashboard" aria-label="HabitFlow home">
            <Logo size={20} />
          </Link>
          <span className="flex-1" />
          <IconButton icon="search" label="Search" onClick={() => useUi.getState().setPaletteOpen(true)} />
          <IconButton icon="add" label="New task" onClick={() => useUi.getState().setQuickAddOpen(true)} />
        </header>
        <main id="main" className="min-w-0 flex-1 bg-surface/40 dark:bg-transparent">
          {children}
        </main>
      </div>

      <MobileNav />
      <CommandPalette />
      <QuickAddDialog />
      <ShortcutsDialog />
    </div>
  );
};
