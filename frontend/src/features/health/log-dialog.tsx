"use client";

import { format, parse, subDays } from "date-fns";
import { useIsMutating } from "@tanstack/react-query";
import { useState } from "react";
import { Controller, useForm, type Control, type FieldErrors, type UseFormRegister } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import type { HealthLog, HealthLogType } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, fieldA11y } from "@/components/ui/field";
import { Segmented } from "@/components/ui/segmented";
import { useCreateHealthLog, useUpdateHealthLog, type HealthLogInput } from "./api";
import { HEALTH_TYPES, MEAL_OPTIONS, SLEEP_QUALITY_OPTIONS, typeMeta } from "./meta";

/** Every input is a string while editing; the schema for the chosen type turns them into numbers. */
type Values = {
  when: string;
  wakeDay: string;
  glasses: string;
  workoutType: string;
  durationMinutes: string;
  caloriesBurned: string;
  notes: string;
  bedtime: string;
  wakeTime: string;
  quality: string;
  mealType: string;
  calories: string;
  protein: string;
  carbs: string;
  fat: string;
  description: string;
  name: string;
  value: string;
  unit: string;
};

const LOCAL_DATETIME = "yyyy-MM-dd'T'HH:mm";
const LOCAL_DAY = "yyyy-MM-dd";

const number = (label: string, { min = 0, max = 100000, int = false } = {}) =>
  z
    .string()
    .trim()
    .min(1, `Enter ${label}`)
    .transform(Number)
    .pipe(
      (int ? z.number().int(`Use a whole number`) : z.number({ error: `Enter ${label}` }))
        .min(min, `At least ${min}`)
        .max(max, `At most ${max}`),
    );

const optionalNumber = (label: string) =>
  z
    .string()
    .trim()
    .transform((value) => (value === "" ? undefined : Number(value)))
    .pipe(
      z
        .number({ error: `Enter ${label} as a number` })
        .min(0, "Can't be negative")
        .max(100000)
        .optional(),
    );

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep it under ${max} characters`)
    .transform((value) => value || undefined);

const when = z
  .string()
  .min(1, "Pick a time")
  .transform((value) => parse(value, LOCAL_DATETIME, new Date()))
  .refine((date) => !Number.isNaN(date.getTime()), "Pick a time")
  .refine((date) => date.getTime() <= Date.now() + 60_000, "That's in the future");

/** Bedtime is on the night before when it is later in the day than the wake time. */
const sleepWindow = (values: Values) => {
  const wake = parse(`${values.wakeDay} ${values.wakeTime}`, `${LOCAL_DAY} HH:mm`, new Date());
  let bed = parse(`${values.wakeDay} ${values.bedtime}`, `${LOCAL_DAY} HH:mm`, new Date());
  if (bed >= wake) bed = subDays(bed, 1);
  return { bed, wake };
};

const schemas = {
  water: z.object({ date: when, glasses: number("glasses", { min: 1, max: 50, int: true }) }),
  gym: z.object({
    date: when,
    workoutType: z.string().trim().min(1, "Name the workout").max(60),
    durationMinutes: number("minutes", { min: 1, max: 1440, int: true }),
    caloriesBurned: optionalNumber("calories"),
    notes: optionalText(500),
  }),
  diet: z.object({
    date: when,
    mealType: z.enum(["breakfast", "lunch", "dinner", "snack"]),
    calories: number("calories"),
    protein: optionalNumber("protein"),
    carbs: optionalNumber("carbs"),
    fat: optionalNumber("fat"),
    description: optionalText(500),
  }),
  custom: z.object({
    date: when,
    name: z.string().trim().min(1, "Name what you measured").max(60),
    value: number("a value", { min: -100000 }),
    unit: z.string().trim().min(1, "Add a unit").max(20),
  }),
};

const sleepSchema = z.object({
  wakeDay: z.string().min(1, "Pick the morning you woke up"),
  bedtime: z.string().min(1, "When did you go to bed?"),
  wakeTime: z.string().min(1, "When did you wake up?"),
  quality: z.enum(["low", "good", "excellent"]),
});

const toInput = (
  type: HealthLogType,
  values: Values,
): { ok: true; input: HealthLogInput } | { ok: false; issues: z.core.$ZodIssue[] } => {
  if (type === "sleep") {
    const parsed = sleepSchema.safeParse(values);
    if (!parsed.success) return { ok: false, issues: parsed.error.issues };
    const { bed, wake } = sleepWindow(values);
    if (wake.getTime() > Date.now() + 60_000) {
      return {
        ok: false,
        issues: [{ code: "custom", path: ["wakeTime"], message: "That's in the future", input: values.wakeTime }],
      };
    }
    return {
      ok: true,
      input: {
        type,
        date: wake.toISOString(),
        bedtime: bed.toISOString(),
        wakeTime: wake.toISOString(),
        quality: parsed.data.quality,
      },
    };
  }
  const parsed = schemas[type].safeParse({ ...values, date: values.when });
  if (!parsed.success) return { ok: false, issues: parsed.error.issues };
  const { date, ...fields } = parsed.data;
  return { ok: true, input: { type, date: date.toISOString(), ...fields } };
};

const blank = (): Values => {
  const now = new Date();
  return {
    when: format(now, LOCAL_DATETIME),
    wakeDay: format(now, LOCAL_DAY),
    glasses: "1",
    workoutType: "",
    durationMinutes: "45",
    caloriesBurned: "",
    notes: "",
    bedtime: "23:00",
    wakeTime: "07:00",
    quality: "good",
    mealType: now.getHours() < 11 ? "breakfast" : now.getHours() < 16 ? "lunch" : "dinner",
    calories: "",
    protein: "",
    carbs: "",
    fat: "",
    description: "",
    name: "",
    value: "",
    unit: "",
  };
};

const str = (value: number | null | undefined) => (value == null ? "" : String(value));

const fromLog = (log: HealthLog): Values => {
  const values = { ...blank(), when: format(new Date(log.date), LOCAL_DATETIME) };
  switch (log.type) {
    case "water":
      return { ...values, glasses: str(log.glasses) };
    case "gym":
      return {
        ...values,
        workoutType: log.workoutType,
        durationMinutes: str(log.durationMinutes),
        caloriesBurned: str(log.caloriesBurned),
        notes: log.notes ?? "",
      };
    case "sleep":
      return {
        ...values,
        wakeDay: format(new Date(log.wakeTime), LOCAL_DAY),
        bedtime: format(new Date(log.bedtime), "HH:mm"),
        wakeTime: format(new Date(log.wakeTime), "HH:mm"),
        quality: log.quality,
      };
    case "diet":
      return {
        ...values,
        mealType: log.mealType,
        calories: str(log.calories),
        protein: str(log.protein),
        carbs: str(log.carbs),
        fat: str(log.fat),
        description: log.description ?? "",
      };
    case "custom":
      return { ...values, name: log.name, value: str(log.value), unit: log.unit };
  }
};

type FieldsProps = { register: UseFormRegister<Values>; control: Control<Values>; errors: FieldErrors<Values> };

const NumberInput = ({ id, error, ...props }: { id: string; error?: string } & React.ComponentProps<typeof Input>) => (
  <Input {...fieldA11y(id, error)} type="number" inputMode="decimal" className="tabular-nums" {...props} />
);

const WhenField = ({ register, errors }: Omit<FieldsProps, "control">) => (
  <Field label="When" htmlFor="log-when" error={errors.when?.message}>
    <Input
      {...fieldA11y("log-when", errors.when?.message)}
      type="datetime-local"
      max={format(new Date(), LOCAL_DATETIME)}
      {...register("when")}
    />
  </Field>
);

const TypeFields = ({ type, register, control, errors }: FieldsProps & { type: HealthLogType }) => {
  switch (type) {
    case "water":
      return (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Glasses" htmlFor="log-glasses" error={errors.glasses?.message} hint="About 250 ml each">
            <NumberInput
              id="log-glasses"
              error={errors.glasses?.message}
              min={1}
              max={50}
              step={1}
              autoFocus
              {...register("glasses")}
            />
          </Field>
          <WhenField register={register} errors={errors} />
        </div>
      );
    case "sleep":
      return (
        <div className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Woke up on" htmlFor="log-wake-day" error={errors.wakeDay?.message}>
              <Input
                {...fieldA11y("log-wake-day", errors.wakeDay?.message)}
                type="date"
                max={format(new Date(), LOCAL_DAY)}
                {...register("wakeDay")}
              />
            </Field>
            <Field label="Went to bed" htmlFor="log-bedtime" error={errors.bedtime?.message}>
              <Input {...fieldA11y("log-bedtime", errors.bedtime?.message)} type="time" {...register("bedtime")} />
            </Field>
            <Field label="Woke up" htmlFor="log-wake" error={errors.wakeTime?.message}>
              <Input {...fieldA11y("log-wake", errors.wakeTime?.message)} type="time" {...register("wakeTime")} />
            </Field>
          </div>
          <Field label="How did you sleep?" htmlFor="log-quality">
            <Controller
              control={control}
              name="quality"
              render={({ field }) => (
                <Segmented
                  aria-label="Sleep quality"
                  value={field.value}
                  onValueChange={field.onChange}
                  options={SLEEP_QUALITY_OPTIONS}
                  className="w-fit"
                />
              )}
            />
          </Field>
        </div>
      );
    case "gym":
      return (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Workout" htmlFor="log-workout" error={errors.workoutType?.message} className="sm:col-span-2">
            <Input
              {...fieldA11y("log-workout", errors.workoutType?.message)}
              autoFocus
              autoComplete="off"
              placeholder="Strength, run, yoga…"
              {...register("workoutType")}
            />
          </Field>
          <Field label="Minutes" htmlFor="log-duration" error={errors.durationMinutes?.message}>
            <NumberInput
              id="log-duration"
              error={errors.durationMinutes?.message}
              min={1}
              step={5}
              {...register("durationMinutes")}
            />
          </Field>
          <Field label="Calories burned (optional)" htmlFor="log-burned" error={errors.caloriesBurned?.message}>
            <NumberInput
              id="log-burned"
              error={errors.caloriesBurned?.message}
              min={0}
              {...register("caloriesBurned")}
            />
          </Field>
          <WhenField register={register} errors={errors} />
          <Field label="Notes (optional)" htmlFor="log-notes" error={errors.notes?.message}>
            <Input
              {...fieldA11y("log-notes", errors.notes?.message)}
              autoComplete="off"
              placeholder="PR on deadlift"
              {...register("notes")}
            />
          </Field>
        </div>
      );
    case "diet":
      return (
        <div className="grid gap-4">
          <Field label="Meal" htmlFor="log-meal">
            <Controller
              control={control}
              name="mealType"
              render={({ field }) => (
                <Segmented
                  aria-label="Meal"
                  value={field.value}
                  onValueChange={field.onChange}
                  options={MEAL_OPTIONS}
                  className="w-fit"
                />
              )}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Calories" htmlFor="log-calories" error={errors.calories?.message}>
              <NumberInput
                id="log-calories"
                error={errors.calories?.message}
                min={0}
                autoFocus
                {...register("calories")}
              />
            </Field>
            <WhenField register={register} errors={errors} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            {(["protein", "carbs", "fat"] as const).map((macro) => (
              <Field
                key={macro}
                label={`${macro[0].toUpperCase()}${macro.slice(1)} (g)`}
                htmlFor={`log-${macro}`}
                error={errors[macro]?.message}
              >
                <NumberInput
                  id={`log-${macro}`}
                  error={errors[macro]?.message}
                  min={0}
                  placeholder="–"
                  {...register(macro)}
                />
              </Field>
            ))}
          </div>
          <Field label="What you ate (optional)" htmlFor="log-description" error={errors.description?.message}>
            <Input
              {...fieldA11y("log-description", errors.description?.message)}
              autoComplete="off"
              placeholder="Chicken rice bowl"
              {...register("description")}
            />
          </Field>
        </div>
      );
    case "custom":
      return (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="What you measured" htmlFor="log-name" error={errors.name?.message} className="sm:col-span-2">
            <Input
              {...fieldA11y("log-name", errors.name?.message)}
              autoFocus
              autoComplete="off"
              placeholder="Weight, steps, resting heart rate…"
              {...register("name")}
            />
          </Field>
          <Field label="Value" htmlFor="log-value" error={errors.value?.message}>
            <NumberInput id="log-value" error={errors.value?.message} step="any" {...register("value")} />
          </Field>
          <Field label="Unit" htmlFor="log-unit" error={errors.unit?.message}>
            <Input
              {...fieldA11y("log-unit", errors.unit?.message)}
              autoComplete="off"
              placeholder="kg"
              {...register("unit")}
            />
          </Field>
          <WhenField register={register} errors={errors} />
        </div>
      );
  }
};

type LogDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  log?: HealthLog;
  initialType?: HealthLogType;
};

const FORM_ID = "health-log-form";

/**
 * The form lives inside the dialog's content, which mounts on open, so each
 * open starts from the log being edited (or a blank entry) without syncing state.
 */
const LogForm = ({ log, initialType, onDone }: { log?: HealthLog; initialType: HealthLogType; onDone: () => void }) => {
  const create = useCreateHealthLog();
  const update = useUpdateHealthLog();
  const [type, setType] = useState<HealthLogType>(log?.type ?? initialType);
  const {
    register,
    control,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<Values>({
    defaultValues: log ? fromLog(log) : blank(),
  });

  const onSubmit = (values: Values) => {
    clearErrors();
    const result = toInput(type, values);
    if (!result.ok) {
      for (const issue of result.issues) {
        const key = issue.path[0] === "date" ? "when" : (issue.path[0] as keyof Values);
        setError(key, { message: issue.message });
      }
      return;
    }
    const done = () => {
      onDone();
      toast.success(log ? "Log updated" : `${typeMeta(type).label} logged`);
    };
    // The API ignores `type` on update: a log keeps the kind it was created with.
    if (log) update.mutate({ id: log.id, ...result.input }, { onSuccess: done });
    else create.mutate(result.input, { onSuccess: done });
  };

  return (
    <form
      id={FORM_ID}
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      aria-busy={create.isPending || update.isPending}
      className="grid gap-5"
    >
      {!log && (
        <Segmented
          aria-label="What to log"
          value={type}
          onValueChange={(next) => {
            clearErrors();
            setType(next);
          }}
          options={HEALTH_TYPES.map(({ value, label, icon }) => ({ value, label, icon }))}
          className="w-full overflow-x-auto [&>*]:flex-1 [&>*]:justify-center"
        />
      )}
      <TypeFields type={type} register={register} control={control} errors={errors} />
    </form>
  );
};

/** Log water, sleep, a workout, a meal or any measurement; or edit an existing log. */
export const LogDialog = ({ open, onOpenChange, log, initialType = "water" }: LogDialogProps) => {
  const creating = useIsMutating({ mutationKey: ["health", "save"] }) > 0;
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={log ? `Edit ${typeMeta(log.type).label.toLowerCase()} log` : "Log health"}
      footer={
        <>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form={FORM_ID} variant="primary" loading={creating}>
            {log ? "Save" : "Log it"}
          </Button>
        </>
      }
    >
      <LogForm log={log} initialType={initialType} onDone={() => onOpenChange(false)} />
    </Dialog>
  );
};
