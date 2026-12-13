"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/cn";
import { lastDays } from "@/lib/dates";
import type { Habit } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Icon } from "@/components/ui/icon";
import { IconButton } from "@/components/ui/icon-button";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu";
import { PageContainer, PageHeader, Panel } from "@/components/ui/page";
import { Skeleton, LoadingRegion } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { useExport } from "@/features/insights/api";
import { useDeleteHabit, useHabits, useUpdateHabit } from "./api";
import { HabitDialog } from "./habit-dialog";
import { HABIT_ICONS, frequencyLabel, hue } from "./meta";
import { WeekStrip } from "./week-strip";

const rate = (habit: Habit, days = 30) => {
  const window = new Set(lastDays(days));
  const done = habit.doneDays.filter((day) => window.has(day)).length;
  const expected = habit.frequency === "daily" ? days : Math.round((days / 7) * habit.targetPerWeek);
  return Math.min(100, Math.round((done / Math.max(1, expected)) * 100));
};

const HabitRow = ({
  habit,
  selected,
  onSelect,
  onEdit,
  onDelete,
}: {
  habit: Habit;
  selected: boolean;
  onSelect: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) => {
  const update = useUpdateHabit();
  return (
    <li
      className={cn(
        "group grid grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-3 px-4 py-3.5 transition-colors sm:grid-cols-[auto_minmax(0,1fr)_auto_auto_auto]",
        selected ? "bg-surface-2/80" : "hover:bg-surface-2/50",
      )}
    >
      <span
        className="flex size-9 items-center justify-center rounded-lg text-white"
        style={{ backgroundColor: hue(habit.color) }}
      >
        <Icon name={HABIT_ICONS[habit.icon]} size={17} />
      </span>
      <button type="button" onClick={onSelect} className="min-w-0 text-left" aria-pressed={selected}>
        <span className="block truncate text-sm font-medium">{habit.name}</span>
        <span className="block truncate text-xs text-fg-muted">
          {frequencyLabel(habit)} · {rate(habit)}% last 30 days
        </span>
      </button>
      <div className="col-span-3 row-start-2 sm:col-span-1 sm:row-start-auto">
        <WeekStrip habit={habit} />
      </div>
      <div className="hidden w-20 text-right sm:block">
        <p className="flex items-center justify-end gap-1 text-sm font-semibold tabular-nums">
          <Icon name="streak" size={14} className={habit.streak.current > 0 ? "text-accent" : "text-fg-subtle"} />
          {habit.streak.current}
        </p>
        <p className="text-2xs text-fg-subtle tabular-nums">best {habit.streak.longest}</p>
      </div>
      <Menu>
        <MenuTrigger asChild>
          <IconButton
            icon="more"
            label={`Actions for ${habit.name}`}
            size="sm"
            className="col-start-3 row-start-1 sm:col-start-auto sm:row-start-auto"
          />
        </MenuTrigger>
        <MenuContent>
          <MenuItem icon="edit" onSelect={onEdit}>
            Edit
          </MenuItem>
          <MenuItem
            icon="archive"
            onSelect={() =>
              update.mutate(
                { id: habit.id, archived: true },
                { onSuccess: () => toast.success("Habit archived", { description: "Its history is kept." }) },
              )
            }
          >
            Archive
          </MenuItem>
          <MenuSeparator />
          <MenuItem icon="delete" tone="danger" onSelect={onDelete}>
            Delete
          </MenuItem>
        </MenuContent>
      </Menu>
    </li>
  );
};

/** A habit's last 26 weeks, coloured in its own hue. */
const HabitHistory = ({ habit }: { habit: Habit }) => {
  const days = lastDays(53 * 7);
  const done = new Set(habit.doneDays);
  const firstWeekday = (new Date(days[0]).getDay() + 6) % 7;
  const cells: (string | null)[] = [...Array(firstWeekday).fill(null), ...days];
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  const total = days.filter((day) => done.has(day)).length;

  return (
    <Panel
      title={
        <h2 className="flex items-center gap-2 text-sm font-medium">
          <span className="size-2 rounded-full" style={{ backgroundColor: hue(habit.color) }} />
          {habit.name}
        </h2>
      }
      actions={<span className="text-xs text-fg-muted tabular-nums">{total} check-ins this year</span>}
    >
      <div className="flex justify-end overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_32px)]">
        <div
          role="img"
          aria-label={`${habit.name}: ${total} check-ins in the last year`}
          className="flex w-max shrink-0 gap-[3px]"
        >
          {weeks.map((week, index) => (
            <div key={index} className="grid grid-rows-7 gap-[3px]">
              {week.map((day, row) =>
                day ? (
                  <span
                    key={day}
                    title={day}
                    className="size-3 rounded-[3px] bg-tick-0"
                    style={done.has(day) ? { backgroundColor: hue(habit.color) } : undefined}
                  />
                ) : (
                  <span key={`p${row}`} className="size-3" />
                ),
              )}
            </div>
          ))}
        </div>
      </div>
      <dl className="mt-4 grid grid-cols-3 gap-4 border-t border-border pt-4">
        {[
          ["Current streak", `${habit.streak.current} ${habit.frequency === "daily" ? "days" : "weeks"}`],
          ["Best streak", `${habit.streak.longest} ${habit.frequency === "daily" ? "days" : "weeks"}`],
          ["Last 30 days", `${rate(habit)}%`],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-fg-muted">{label}</dt>
            <dd className="text-lg font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
};

const HabitsSkeleton = () => (
  <LoadingRegion label="Loading habits">
    <div className="divide-y divide-border rounded-lg border border-border bg-surface">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="flex items-center gap-4 px-4 py-3.5">
          <Skeleton className="size-9 rounded-lg" />
          <div className="grid flex-1 gap-1.5">
            <Skeleton className="h-3.5 w-40" />
            <Skeleton className="h-3 w-28" />
          </div>
          <div className="hidden gap-1 sm:flex">
            {Array.from({ length: 7 }, (_, i) => (
              <Skeleton key={i} className="size-7" />
            ))}
          </div>
        </div>
      ))}
    </div>
  </LoadingRegion>
);

export const HabitsView = () => {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const habits = useHabits();
  const remove = useDeleteHabit();
  const exportCsv = useExport();
  const [editing, setEditing] = useState<Habit | undefined>();
  const [dialogOpen, setDialogOpen] = useState(params.get("new") === "1");
  const [deleting, setDeleting] = useState<Habit | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const list = habits.data ?? [];
  const selected = list.find((habit) => habit.id === selectedId) ?? list[0];
  const today = lastDays(1)[0];
  const doneToday = list.filter((habit) => habit.doneDays.includes(today)).length;

  const openDialog = (habit?: Habit) => {
    setEditing(habit);
    setDialogOpen(true);
  };

  return (
    <PageContainer>
      <PageHeader
        title="Habits"
        description={
          list.length
            ? `${doneToday} of ${list.length} done today. Tap a day to check it in.`
            : "Small things, done often."
        }
        actions={
          <>
            <Button
              variant="ghost"
              icon="download"
              onClick={() => exportCsv.mutate("habits")}
              loading={exportCsv.isPending}
            >
              Export
            </Button>
            <Button variant="primary" icon="add" onClick={() => openDialog()}>
              New habit
            </Button>
          </>
        }
      />

      <div className="mt-6 grid gap-6">
        {habits.isPending ? (
          <HabitsSkeleton />
        ) : habits.isError ? (
          <Panel>
            <ErrorState error={habits.error} onRetry={() => habits.refetch()} retrying={habits.isFetching} />
          </Panel>
        ) : list.length === 0 ? (
          <Panel>
            <EmptyState
              icon="habits"
              title="Start with one habit"
              description="Pick something you can do in under ten minutes. Check it in each day and watch the streak grow."
              action={
                <Button variant="primary" icon="add" onClick={() => openDialog()}>
                  New habit
                </Button>
              }
            />
          </Panel>
        ) : (
          <>
            <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
              {list.map((habit) => (
                <HabitRow
                  key={habit.id}
                  habit={habit}
                  selected={habit.id === selected?.id}
                  onSelect={() => setSelectedId(habit.id)}
                  onEdit={() => openDialog(habit)}
                  onDelete={() => setDeleting(habit)}
                />
              ))}
            </ul>
            {selected && <HabitHistory habit={selected} />}
          </>
        )}
      </div>

      <HabitDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open && params.get("new")) router.replace(pathname);
        }}
        habit={editing}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Delete this habit?"
        description={
          <>
            “{deleting?.name}” and all {deleting?.doneDays.length ?? 0} of its check-ins will be deleted. Archive it
            instead to keep the history.
          </>
        }
        confirmLabel="Delete habit"
        pending={remove.isPending}
        onConfirm={() =>
          deleting &&
          remove.mutate(deleting.id, {
            onSuccess: () => {
              setDeleting(null);
              toast.success("Habit deleted");
            },
          })
        }
      />
    </PageContainer>
  );
};
