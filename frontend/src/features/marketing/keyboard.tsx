import { Icon, type IconName } from "@/components/ui/icon";
import { Kbd } from "@/components/ui/kbd";
import { SHORTCUT_GROUPS } from "@/components/layout/shortcuts";
import { Section, SectionHeading } from "./layout";

const PALETTE: { group: string; items: { icon: IconName; label: string; hint?: string[] }[] }[] = [
  {
    group: "Tasks",
    items: [
      { icon: "todos", label: "Write the Q3 review", hint: ["Today"] },
      { icon: "todos", label: "Ship the onboarding checklist" },
    ],
  },
  {
    group: "Go to",
    items: [
      { icon: "habits", label: "Habits", hint: ["G", "H"] },
      { icon: "focus", label: "Focus", hint: ["G", "F"] },
    ],
  },
  {
    group: "Actions",
    items: [
      { icon: "add", label: "New task", hint: ["C"] },
      { icon: "download", label: "Export tasks as CSV" },
    ],
  },
];

/** A still of the command palette, drawn with the app's own pieces. */
const PaletteStill = () => (
  <div aria-hidden className="overflow-hidden rounded-lg border border-border bg-surface shadow-overlay">
    <div className="flex h-12 items-center gap-2.5 border-b border-border px-4">
      <Icon name="search" size={16} className="text-fg-subtle" />
      <span className="text-sm">q3</span>
      <span className="h-4 w-px bg-accent" />
      <Kbd keys={["esc"]} className="ml-auto" />
    </div>
    <div className="grid gap-2 p-2">
      {PALETTE.map((group, groupIndex) => (
        <div key={group.group}>
          <p className="px-2 pt-1 pb-1.5 text-2xs font-medium text-fg-subtle">{group.group}</p>
          {group.items.map((item, index) => {
            const selected = groupIndex === 0 && index === 0;
            return (
              <div
                key={item.label}
                className={`flex h-9 items-center gap-2.5 rounded-md px-2 text-sm ${selected ? "bg-surface-2 text-fg" : "text-fg-muted"}`}
              >
                <Icon name={item.icon} size={15} className={selected ? "text-accent" : undefined} />
                {item.label}
                {item.hint && <Kbd keys={item.hint} className="ml-auto" />}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  </div>
);

export const Keyboard = () => {
  const rows = SHORTCUT_GROUPS.flatMap((group) => group.rows).slice(0, 10);
  return (
    <Section id="keyboard" labelledBy="keyboard-title">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div className="grid content-start gap-10">
          <SectionHeading
            id="keyboard-title"
            marker="Keyboard first"
            title="Your hands never leave the keys."
            lead="Press ⌘K to find any task, project or command. Single keys take you everywhere else."
          />
          <dl className="divide-y divide-border border-y border-border">
            {rows.map(([label, keys]) => (
              <div key={label} className="flex h-10 items-center justify-between gap-4">
                <dt className="text-sm text-fg-muted">{label}</dt>
                <dd>
                  <Kbd keys={keys} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="lg:pt-24">
          <PaletteStill />
        </div>
      </div>
    </Section>
  );
};
