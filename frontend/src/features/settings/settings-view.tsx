"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import type { ReactNode } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import type { ExportKind, User } from "@/lib/types";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Field, Input, fieldA11y } from "@/components/ui/field";
import { Icon, type IconName } from "@/components/ui/icon";
import { Kbd } from "@/components/ui/kbd";
import { PageContainer, PageHeader } from "@/components/ui/page";
import { Segmented } from "@/components/ui/segmented";
import { Skeleton } from "@/components/ui/skeleton";
import { useUi } from "@/components/layout/ui-store";
import { useMounted } from "@/hooks/use-mounted";
import { THEME_OPTIONS, useLogout, useThemePreference, useUpdateProfile } from "@/features/auth/api";
import { useSession } from "@/features/auth/session-store";
import { useExport } from "@/features/insights/api";

/** A titled block of settings with a one-line explanation on the left. */
const Section = ({ title, description, children }: { title: string; description: string; children: ReactNode }) => (
  <section className="grid gap-4 border-t border-border py-8 first:border-t-0 first:pt-0 md:grid-cols-[240px_minmax(0,1fr)] md:gap-10">
    <div className="grid content-start gap-1">
      <h2 className="text-sm font-medium">{title}</h2>
      <p className="text-sm text-pretty text-fg-muted">{description}</p>
    </div>
    <div className="min-w-0">{children}</div>
  </section>
);

const profileSchema = z.object({ name: z.string().trim().min(1, "Enter your name").max(80) });

const ProfileForm = ({ user }: { user: User }) => {
  const update = useUpdateProfile();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    values: { name: user.name },
  });
  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) =>
        update.mutate(values, {
          onSuccess: ({ user: next }) => {
            reset({ name: next.name });
            toast.success("Profile saved");
          },
        }),
      )}
      className="grid max-w-md gap-4"
    >
      <div className="flex items-center gap-3">
        <Avatar name={user.name} size="lg" />
        <div className="grid min-w-0">
          <span className="truncate text-sm font-medium">{user.name}</span>
          <span className="truncate text-xs text-fg-muted">
            Member since {format(new Date(user.createdAt), "MMMM yyyy")}
          </span>
        </div>
      </div>
      <Field label="Name" htmlFor="settings-name" error={errors.name?.message}>
        <Input {...fieldA11y("settings-name", errors.name?.message)} autoComplete="name" {...register("name")} />
      </Field>
      <Field label="Email" htmlFor="settings-email" hint="Your sign-in address. It can't be changed yet.">
        <Input id="settings-email" value={user.email} readOnly disabled />
      </Field>
      <div>
        <Button type="submit" variant="primary" disabled={!isDirty} loading={update.isPending}>
          Save profile
        </Button>
      </div>
    </form>
  );
};

const numberField = (label: string, min: number, max: number) =>
  z
    .string()
    .trim()
    .min(1, `Enter ${label}`)
    .transform(Number)
    .pipe(z.number().int("Use a whole number").min(min, `At least ${min}`).max(max, `At most ${max}`));

const routineSchema = z.object({
  focusMinutes: numberField("minutes", 5, 120),
  breakMinutes: numberField("minutes", 1, 60),
  dailyWaterGoal: numberField("glasses", 1, 30),
});
type RoutineInput = z.input<typeof routineSchema>;
type RoutineOutput = z.output<typeof routineSchema>;

const ROUTINE_FIELDS: { name: keyof RoutineInput; label: string; unit: string; hint: string }[] = [
  { name: "focusMinutes", label: "Focus session", unit: "min", hint: "5 to 120" },
  { name: "breakMinutes", label: "Break", unit: "min", hint: "1 to 60" },
  { name: "dailyWaterGoal", label: "Daily water goal", unit: "glasses", hint: "1 to 30" },
];

const RoutineForm = ({ preferences }: { preferences: User["preferences"] }) => {
  const update = useUpdateProfile();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<RoutineInput, unknown, RoutineOutput>({
    resolver: zodResolver(routineSchema),
    values: {
      focusMinutes: String(preferences.focusMinutes),
      breakMinutes: String(preferences.breakMinutes),
      dailyWaterGoal: String(preferences.dailyWaterGoal),
    },
  });
  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) =>
        update.mutate(
          { preferences: values },
          {
            onSuccess: () => {
              reset({
                focusMinutes: String(values.focusMinutes),
                breakMinutes: String(values.breakMinutes),
                dailyWaterGoal: String(values.dailyWaterGoal),
              });
              toast.success("Routine saved");
            },
          },
        ),
      )}
      className="grid gap-4 sm:grid-cols-3"
    >
      {ROUTINE_FIELDS.map((field) => {
        const id = `settings-${field.name}`;
        const error = errors[field.name]?.message;
        return (
          <Field key={field.name} label={field.label} htmlFor={id} error={error} hint={field.hint}>
            <div className="relative">
              <Input
                {...fieldA11y(id, error)}
                type="number"
                inputMode="numeric"
                className="pr-16 tabular-nums"
                {...register(field.name)}
              />
              <span className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-xs text-fg-subtle">
                {field.unit}
              </span>
            </div>
          </Field>
        );
      })}
      <div className="sm:col-span-3">
        <Button type="submit" variant="primary" disabled={!isDirty} loading={update.isPending}>
          Save routine
        </Button>
      </div>
    </form>
  );
};

const EXPORTS: { kind: ExportKind; label: string; icon: IconName; detail: string }[] = [
  { kind: "todos", label: "Tasks", icon: "todos", detail: "Every task with its status, due date, tags and recurrence" },
  { kind: "habits", label: "Habits", icon: "habits", detail: "One row per check-in" },
  { kind: "focus", label: "Focus sessions", icon: "focus", detail: "Planned and focused minutes per session" },
  {
    kind: "health",
    label: "Health logs",
    icon: "health",
    detail: "Water, sleep, workouts, meals and custom measurements",
  },
];

const Exports = () => {
  const exportCsv = useExport();
  return (
    <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
      {EXPORTS.map((item) => (
        <li key={item.kind} className="flex items-center gap-3 px-4 py-3">
          <Icon name={item.icon} size={16} className="text-fg-muted" />
          <div className="grid min-w-0 flex-1">
            <span className="text-sm">{item.label}</span>
            <span className="truncate text-xs text-fg-muted">{item.detail}</span>
          </div>
          <Button
            size="sm"
            variant="secondary"
            icon="download"
            loading={exportCsv.isPending && exportCsv.variables === item.kind}
            onClick={() => exportCsv.mutate(item.kind)}
          >
            CSV
          </Button>
        </li>
      ))}
    </ul>
  );
};

export const SettingsView = () => {
  const user = useSession((state) => state.user);
  const { theme, setTheme } = useThemePreference();
  const mounted = useMounted();
  const logout = useLogout();
  const setShortcutsOpen = useUi((state) => state.setShortcutsOpen);

  return (
    <PageContainer className="max-w-4xl">
      <PageHeader title="Settings" description="Your profile, how HabitFlow looks, and your data." />
      <div className="mt-8">
        <Section title="Profile" description="How you appear to people on your projects.">
          {user ? <ProfileForm user={user} /> : <Skeleton className="h-48 max-w-md" />}
        </Section>
        <Section title="Appearance" description="System follows your device and switches with it.">
          {mounted ? (
            <Segmented aria-label="Theme" value={theme} onValueChange={setTheme} options={THEME_OPTIONS} />
          ) : (
            <Skeleton className="h-8 w-56" />
          )}
        </Section>
        <Section title="Routine" description="Defaults for the focus timer and your daily water target.">
          {user ? <RoutineForm preferences={user.preferences} /> : <Skeleton className="h-40 max-w-md" />}
        </Section>
        <Section title="Keyboard" description="Almost everything has a shortcut. Press ? anywhere to see them.">
          <Button icon="command" onClick={() => setShortcutsOpen(true)}>
            Show shortcuts <Kbd keys={["?"]} className="ml-1" />
          </Button>
        </Section>
        <Section title="Export" description="Download your data as CSV. It opens in any spreadsheet.">
          <Exports />
        </Section>
        <Section title="Session" description="Sign out on this device. Your data stays in your account.">
          <Button variant="danger-ghost" icon="logout" loading={logout.isPending} onClick={() => logout.mutate()}>
            Sign out
          </Button>
        </Section>
      </div>
    </PageContainer>
  );
};
