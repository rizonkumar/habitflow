import { TickGrid } from "@/components/ui/tick-grid";

/** A deterministic activity pattern for the sign-in panel (no data needed). */
const demoCells = () => {
  const cells = [];
  const start = new Date(Date.UTC(2026, 0, 5));
  for (let i = 0; i < 26 * 7; i += 1) {
    const date = new Date(start.getTime() + i * 86_400_000);
    const wave = Math.sin(i / 9) + Math.sin(i / 3.7) * 0.6;
    const count = (i * 37) % 11 === 0 ? 0 : Math.max(0, Math.round(2 + wave * 2 + (i / 182) * 3));
    cells.push({ day: date.toISOString().slice(0, 10), count });
  }
  return cells;
};

export const AuthAside = () => (
  <aside className="relative hidden overflow-hidden border-l border-border bg-surface-2 lg:flex lg:flex-col lg:justify-between lg:p-12">
    <div className="grid max-w-md gap-4">
      <p className="font-mono text-xs text-fg-subtle">Six months of small days</p>
      <p className="text-2xl font-semibold tracking-tight text-balance">
        Every square is a day you showed up. HabitFlow keeps the count so you can keep going.
      </p>
    </div>
    <div className="grid gap-4">
      <TickGrid cells={demoCells()} label="Example activity over six months" className="[&_span]:size-[14px]" />
      <dl className="flex gap-8 font-mono text-xs text-fg-muted">
        <div>
          <dt className="text-fg-subtle">current streak</dt>
          <dd className="text-lg text-fg tabular-nums">23 days</dd>
        </div>
        <div>
          <dt className="text-fg-subtle">focus this week</dt>
          <dd className="text-lg text-fg tabular-nums">11h 40m</dd>
        </div>
        <div>
          <dt className="text-fg-subtle">tasks closed</dt>
          <dd className="text-lg text-fg tabular-nums">312</dd>
        </div>
      </dl>
    </div>
  </aside>
);
