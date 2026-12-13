"use client";

import { Dialog } from "@/components/ui/dialog";
import { Kbd } from "@/components/ui/kbd";
import { SHORTCUT_GROUPS } from "./shortcuts";
import { useUi } from "./ui-store";

export const ShortcutsDialog = () => {
  const open = useUi((state) => state.shortcutsOpen);
  const setOpen = useUi((state) => state.setShortcutsOpen);
  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
      title="Keyboard shortcuts"
      description="HabitFlow is built to run from the keyboard."
    >
      <div className="grid gap-6">
        {SHORTCUT_GROUPS.map((group) => (
          <section key={group.title}>
            <h3 className="mb-1.5 text-2xs font-medium tracking-wide text-fg-subtle uppercase">{group.title}</h3>
            <dl className="divide-y divide-border">
              {group.rows.map(([label, keys]) => (
                <div key={label} className="flex h-9 items-center justify-between">
                  <dt className="text-sm text-fg-muted">{label}</dt>
                  <dd>
                    <Kbd keys={keys} />
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </Dialog>
  );
};
