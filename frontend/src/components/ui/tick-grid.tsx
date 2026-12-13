import { cn } from "@/lib/cn";
import { format, parseISO } from "date-fns";

export type TickCell = { day: string; count: number };

const LEVELS = ["bg-tick-0", "bg-tick-1", "bg-tick-2", "bg-tick-3", "bg-tick-4"];

/** 0 → 0, then quartiles of the busiest day so one huge day doesn't flatten the rest. */
const levelFor = (count: number, max: number) => {
  if (count <= 0 || max <= 0) return 0;
  return Math.min(4, Math.max(1, Math.ceil((count / max) * 4)));
};

type TickGridProps = {
  cells: TickCell[];
  /** Label for the whole grid, read by screen readers. */
  label: string;
  unit?: string;
  className?: string;
  cellClassName?: string;
};

/**
 * HabitFlow's signature mark: days as small squares in week columns,
 * Monday on top, the newest week on the right. Empty days stay graphite;
 * active days fill with ember.
 */
export const TickGrid = ({ cells, label, unit = "things done", className, cellClassName }: TickGridProps) => {
  const max = Math.max(0, ...cells.map((cell) => cell.count));
  const firstWeekday = cells.length ? (parseISO(cells[0].day).getDay() + 6) % 7 : 0;
  const padded: (TickCell | null)[] = [...Array(firstWeekday).fill(null), ...cells];
  const weeks: (TickCell | null)[][] = [];
  for (let i = 0; i < padded.length; i += 7) weeks.push(padded.slice(i, i + 7));

  return (
    <div role="img" aria-label={label} className={cn("flex gap-[3px] overflow-hidden", className)}>
      {weeks.map((week, index) => (
        <div key={index} className="grid grid-rows-7 gap-[3px]">
          {week.map((cell, row) =>
            cell ? (
              <span
                key={cell.day}
                title={`${format(parseISO(cell.day), "EEE, MMM d")}: ${cell.count} ${unit}`}
                className={cn("size-[11px] rounded-[2.5px]", LEVELS[levelFor(cell.count, max)], cellClassName)}
              />
            ) : (
              <span key={`pad-${row}`} className={cn("size-[11px]", cellClassName)} />
            ),
          )}
        </div>
      ))}
    </div>
  );
};

export const TickLegend = () => (
  <span className="inline-flex items-center gap-1.5 text-2xs text-fg-subtle">
    Less
    {LEVELS.map((level) => (
      <span key={level} className={cn("size-[9px] rounded-[2px]", level)} />
    ))}
    More
  </span>
);
