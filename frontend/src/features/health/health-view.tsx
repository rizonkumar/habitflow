"use client";

import { format, isToday, isYesterday, startOfDay, subDays } from "date-fns";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/cn";
import { dayKey, formatMinutes, formatTime, fromDayKey, lastDays } from "@/lib/dates";
import type { HealthLog, HealthLogType } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Icon } from "@/components/ui/icon";
import { IconButton } from "@/components/ui/icon-button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { PageContainer, PageHeader, Panel } from "@/components/ui/page";
import { ProgressBar } from "@/components/ui/progress";
import { Segmented } from "@/components/ui/segmented";
import { LoadingRegion, Skeleton } from "@/components/ui/skeleton";
import { StatStrip } from "@/components/ui/stat-strip";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { useSession } from "@/features/auth/session-store";
import { useExport } from "@/features/insights/api";
import { useCreateHealthLog, useDeleteHealthLog, useHealthLogs } from "./api";
import { LogDialog } from "./log-dialog";
import { HEALTH_TYPES, summarize, typeMeta } from "./meta";

const WINDOW_DAYS = 30;
const TREND_DAYS = 14;

const logDay = (log: HealthLog) => dayKey(new Date(log.type === "sleep" ? log.wakeTime : log.date));

const sumWhere = <T extends HealthLog["type"]>(
  logs: HealthLog[],
  type: T,
  day: string,
  pick: (log: Extract<HealthLog, { type: T }>) => number,
) =>
  logs
    .filter((log): log is Extract<HealthLog, { type: T }> => log.type === type && logDay(log) === day)
    .reduce((total, log) => total + pick(log), 0);

type Metric = "water" | "sleep" | "gym" | "diet";

const METRICS: Record<
  Metric,
  { label: string; unit: string; value: (logs: HealthLog[], day: string) => number; format: (n: number) => string }
> = {
  water: {
    label: "Water",
    unit: "glasses",
    value: (logs, day) => sumWhere(logs, "water", day, (log) => log.glasses),
    format: (n) => `${n}`,
  },
  sleep: {
    label: "Sleep",
    unit: "hours",
    value: (logs, day) => sumWhere(logs, "sleep", day, (log) => log.sleepDurationMinutes) / 60,
    format: (n) => (n ? formatMinutes(n * 60) : "0"),
  },
  gym: {
    label: "Workout",
    unit: "minutes",
    value: (logs, day) => sumWhere(logs, "gym", day, (log) => log.durationMinutes),
    format: (n) => formatMinutes(n),
  },
  diet: {
    label: "Calories",
    unit: "kcal",
    value: (logs, day) => sumWhere(logs, "diet", day, (log) => log.calories),
    format: (n) => n.toLocaleString(),
  },
};

const TodayStrip = ({
  logs,
  waterGoal,
  onAddWater,
  adding,
}: {
  logs?: HealthLog[];
  waterGoal: number;
  onAddWater: () => void;
  adding: boolean;
}) => {
  const today = dayKey();
  const week = lastDays(7);
  const water = logs && METRICS.water.value(logs, today);
  const lastSleep = logs?.find((log): log is Extract<HealthLog, { type: "sleep" }> => log.type === "sleep");
  const workoutMinutes = logs && week.reduce((total, day) => total + METRICS.gym.value(logs, day), 0);
  const workouts = logs?.filter((log) => log.type === "gym" && week.includes(logDay(log))).length ?? 0;
  const calories = logs && METRICS.diet.value(logs, today);
  const meals = logs?.filter((log) => log.type === "diet" && logDay(log) === today).length ?? 0;

  return (
    <StatStrip
      items={[
        {
          label: "Water today",
          icon: "water",
          tint: "var(--hue-sky)",
          value:
            water === undefined ? undefined : (
              <span>
                {water}
                <span className="text-base font-normal text-fg-subtle"> / {waterGoal}</span>
              </span>
            ),
          footer: logs && (
            <div className="flex items-center gap-3">
              <ProgressBar value={water ?? 0} max={waterGoal} label="Water goal" className="bg-[var(--hue-sky)]" />
              <Button
                size="sm"
                variant="secondary"
                icon="add"
                onClick={onAddWater}
                loading={adding}
                className="shrink-0"
              >
                Glass
              </Button>
            </div>
          ),
        },
        {
          label: "Last sleep",
          icon: "sleep",
          tint: "var(--hue-iris)",
          value: logs ? (lastSleep ? formatMinutes(lastSleep.sleepDurationMinutes) : "–") : undefined,
          detail: lastSleep
            ? `${formatTime(lastSleep.bedtime)} → ${formatTime(lastSleep.wakeTime)}, ${isToday(new Date(lastSleep.wakeTime)) ? "last night" : format(new Date(lastSleep.wakeTime), "EEE d MMM")}`
            : "Nothing logged yet",
        },
        {
          label: "Training, 7 days",
          icon: "dumbbell",
          tint: "var(--hue-ember)",
          value: workoutMinutes === undefined ? undefined : formatMinutes(workoutMinutes),
          detail: `${workouts} ${workouts === 1 ? "session" : "sessions"}`,
        },
        {
          label: "Eaten today",
          icon: "diet",
          tint: "var(--hue-moss)",
          value: calories === undefined ? undefined : `${calories.toLocaleString()}`,
          detail: `kcal across ${meals} ${meals === 1 ? "meal" : "meals"}`,
        },
      ]}
    />
  );
};

const Trend = ({ logs, waterGoal }: { logs: HealthLog[]; waterGoal: number }) => {
  const [metric, setMetric] = useState<Metric>("water");
  const config = METRICS[metric];
  const days = lastDays(TREND_DAYS);
  const values = days.map((day) => config.value(logs, day));
  const logged = values.filter((value) => value > 0);
  const average = logged.length ? logged.reduce((a, b) => a + b, 0) / logged.length : 0;
  const goal = metric === "water" ? waterGoal : null;
  const ceiling = Math.max(...values, goal ?? 0, 1);

  return (
    <Panel
      title={`${TREND_DAYS} days`}
      actions={
        <Segmented
          size="sm"
          aria-label="Metric"
          value={metric}
          onValueChange={setMetric}
          options={(Object.keys(METRICS) as Metric[]).map((key) => ({ value: key, label: METRICS[key].label }))}
        />
      }
    >
      <figure>
        <p className="mb-5 text-xs text-fg-muted">
          <span className="text-lg font-semibold tracking-tight text-fg tabular-nums">
            {config.format(Math.round(average * 10) / 10)}
          </span>{" "}
          {metric === "sleep" ? "a night" : metric === "gym" ? "a session day" : `${config.unit} a day`}, on days you
          logged
        </p>
        <div
          role="img"
          aria-label={`${config.label} per day for the last ${TREND_DAYS} days, average ${config.format(average)} on logged days`}
          className="relative flex h-36 items-end gap-1 sm:gap-1.5"
        >
          {goal !== null && (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 border-t border-dashed border-fg-subtle/50"
              style={{ bottom: `${(goal / ceiling) * 100}%` }}
            >
              <span className="absolute -top-4 right-0 text-2xs text-fg-subtle">goal {goal}</span>
            </div>
          )}
          {values.map((value, index) => (
            <div key={days[index]} className="group relative flex h-full flex-1 items-end">
              <div
                className={cn(
                  "w-full rounded-[3px] transition-opacity duration-150 group-hover:opacity-80",
                  value === 0 && "bg-surface-3",
                )}
                style={{
                  height: value ? `${Math.max(4, (value / ceiling) * 100)}%` : 3,
                  backgroundColor: value ? typeMeta(metric).hue : undefined,
                  opacity: index === values.length - 1 ? 1 : 0.85,
                }}
              />
              <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 rounded border border-border bg-surface px-1.5 py-0.5 text-2xs whitespace-nowrap tabular-nums shadow-overlay group-hover:block">
                {format(fromDayKey(days[index]), "EEE d")} · {config.format(value)}
              </span>
            </div>
          ))}
        </div>
        <figcaption className="mt-2 flex gap-1 text-2xs text-fg-subtle sm:gap-1.5" aria-hidden>
          {days.map((day, index) => (
            <span key={day} className={cn("flex-1 text-center tabular-nums", index % 2 === 1 && "max-sm:invisible")}>
              {index === days.length - 1 ? "Today" : format(fromDayKey(day), "d")}
            </span>
          ))}
        </figcaption>
      </figure>
    </Panel>
  );
};

const dayLabel = (key: string) => {
  const date = fromDayKey(key);
  if (isToday(date)) return "Today";
  if (isYesterday(date)) return "Yesterday";
  return format(date, "EEEE, d MMMM");
};

type Filter = "all" | HealthLogType;

const LogRow = ({ log, onEdit, onDelete }: { log: HealthLog; onEdit: () => void; onDelete: () => void }) => {
  const meta = typeMeta(log.type);
  const { title, detail } = summarize(log);
  return (
    <li className="group flex items-center gap-3 px-4 py-2.5 hover:bg-surface-2/60">
      <span
        className="flex size-7 shrink-0 items-center justify-center rounded-md"
        style={{ color: meta.hue, backgroundColor: `color-mix(in oklch, ${meta.hue} 14%, transparent)` }}
      >
        <Icon name={meta.icon} size={15} />
      </span>
      <button type="button" onClick={onEdit} className="grid min-w-0 flex-1 text-left focus-visible:outline-none">
        <span className="truncate text-sm">{title}</span>
        {detail && <span className="truncate text-xs text-fg-muted">{detail}</span>}
      </button>
      <time dateTime={log.date} className="shrink-0 text-xs text-fg-subtle tabular-nums">
        {formatTime(log.type === "sleep" ? log.wakeTime : log.date)}
      </time>
      <Menu>
        <MenuTrigger asChild>
          <IconButton
            icon="more"
            size="sm"
            label={`Actions for ${title}`}
            className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100 sm:data-[state=open]:opacity-100"
          />
        </MenuTrigger>
        <MenuContent align="end">
          <MenuItem icon="edit" onSelect={onEdit}>
            Edit
          </MenuItem>
          <MenuItem icon="delete" tone="danger" onSelect={onDelete}>
            Delete
          </MenuItem>
        </MenuContent>
      </Menu>
    </li>
  );
};

const LogList = ({
  logs,
  onEdit,
  onDelete,
  onLog,
}: {
  logs: HealthLog[];
  onEdit: (log: HealthLog) => void;
  onDelete: (log: HealthLog) => void;
  onLog: () => void;
}) => {
  const [filter, setFilter] = useState<Filter>("all");
  const groups = useMemo(() => {
    const byDay = new Map<string, HealthLog[]>();
    for (const log of logs) {
      if (filter !== "all" && log.type !== filter) continue;
      const key = logDay(log);
      byDay.set(key, [...(byDay.get(key) ?? []), log]);
    }
    return [...byDay.entries()].sort(([a], [b]) => b.localeCompare(a));
  }, [logs, filter]);

  return (
    <Panel
      title="Log"
      actions={
        <Segmented
          size="sm"
          aria-label="Show"
          value={filter}
          onValueChange={setFilter}
          options={[
            { value: "all" as Filter, label: "All" },
            ...HEALTH_TYPES.map(({ value, label }) => ({ value: value as Filter, label })),
          ]}
          className="max-w-full overflow-x-auto"
        />
      }
      className="[&>header]:h-auto [&>header]:flex-wrap [&>header]:py-2"
      bodyClassName="p-0"
    >
      {groups.length === 0 ? (
        <EmptyState
          compact
          icon={filter === "all" ? "health" : typeMeta(filter).icon}
          title={
            filter === "all"
              ? "Nothing logged in the last 30 days"
              : `No ${typeMeta(filter).label.toLowerCase()} logs in the last 30 days`
          }
          description="Log a glass of water, last night's sleep or today's workout to start a trend."
          action={
            <Button icon="add" onClick={onLog}>
              Log something
            </Button>
          }
        />
      ) : (
        <div className="divide-y divide-border">
          {groups.map(([day, dayLogs]) => (
            <section key={day} aria-label={dayLabel(day)}>
              <h3 className="sticky top-0 z-[1] flex items-center justify-between bg-surface/95 px-4 pt-3 pb-1 text-xs font-medium text-fg-muted backdrop-blur-sm">
                {dayLabel(day)}
                <span className="font-normal text-fg-subtle tabular-nums">{dayLogs.length}</span>
              </h3>
              <ul className="pb-1.5">
                {dayLogs.map((log) => (
                  <LogRow key={log.id} log={log} onEdit={() => onEdit(log)} onDelete={() => onDelete(log)} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </Panel>
  );
};

const HealthSkeleton = () => (
  <LoadingRegion label="Loading health logs">
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="rounded-lg border border-border bg-surface p-4">
        <Skeleton className="h-4 w-32" />
        <div className="mt-6 flex h-36 items-end gap-1.5">
          {Array.from({ length: TREND_DAYS }, (_, i) => (
            <Skeleton key={i} className="flex-1" style={{ height: `${30 + ((i * 37) % 60)}%` }} />
          ))}
        </div>
      </div>
      <div className="grid gap-3 rounded-lg border border-border bg-surface p-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="size-7" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-3 w-10" />
          </div>
        ))}
      </div>
    </div>
  </LoadingRegion>
);

export const HealthView = () => {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const waterGoal = useSession((state) => state.user?.preferences.dailyWaterGoal ?? 8);
  const from = useMemo(() => startOfDay(subDays(new Date(), WINDOW_DAYS - 1)).toISOString(), []);
  const logs = useHealthLogs({ from });
  const create = useCreateHealthLog();
  const remove = useDeleteHealthLog();
  const exportCsv = useExport();

  const [editing, setEditing] = useState<HealthLog | undefined>();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState<HealthLog | null>(null);

  // Deep link from the command palette: /health?log=1
  const requested = params.get("log") === "1";
  const open = dialogOpen || requested;
  const setOpen = (next: boolean) => {
    setDialogOpen(next);
    if (!next) {
      setEditing(undefined);
      if (requested) router.replace(pathname, { scroll: false });
    }
  };

  const addWater = () =>
    create.mutate(
      { type: "water", glasses: 1, date: new Date().toISOString() },
      { onSuccess: () => toast.success("Glass of water logged") },
    );

  return (
    <PageContainer>
      <PageHeader
        title="Health"
        description="Water, sleep, training and meals in one place. Logging any of them keeps your streak alive."
        actions={
          <>
            <Button
              variant="ghost"
              icon="download"
              onClick={() => exportCsv.mutate("health")}
              loading={exportCsv.isPending}
            >
              Export
            </Button>
            <Button variant="primary" icon="add" onClick={() => setOpen(true)}>
              Log
            </Button>
          </>
        }
      />

      <div className="mt-6 grid gap-4">
        {logs.isError ? (
          <ErrorState error={logs.error} onRetry={() => logs.refetch()} />
        ) : (
          <>
            <TodayStrip
              logs={logs.data}
              waterGoal={waterGoal}
              onAddWater={addWater}
              adding={create.isPending && create.variables?.type === "water" && !dialogOpen}
            />
            {logs.isPending ? (
              <HealthSkeleton />
            ) : (
              <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
                <Trend logs={logs.data} waterGoal={waterGoal} />
                <LogList
                  logs={logs.data}
                  onLog={() => setOpen(true)}
                  onEdit={(log) => {
                    setEditing(log);
                    setDialogOpen(true);
                  }}
                  onDelete={setDeleting}
                />
              </div>
            )}
          </>
        )}
      </div>

      <LogDialog open={open} onOpenChange={setOpen} log={editing} />
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(next) => !next && setDeleting(null)}
        title="Delete this log?"
        description={deleting ? summarize(deleting).title : undefined}
        confirmLabel="Delete"
        pending={remove.isPending}
        onConfirm={() =>
          deleting &&
          remove.mutate(deleting.id, {
            onSuccess: () => {
              setDeleting(null);
              toast.success("Log deleted");
            },
          })
        }
      />
    </PageContainer>
  );
};
