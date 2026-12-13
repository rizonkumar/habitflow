"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import { cn } from "@/lib/cn";
import type { Habit, HabitColor, HabitIcon } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, fieldA11y } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { Segmented } from "@/components/ui/segmented";
import { HABIT_COLORS, HABIT_ICONS, hue } from "./meta";
import { useCreateHabit, useUpdateHabit } from "./api";

const schema = z.object({
  name: z.string().trim().min(1, "Name the habit").max(60),
  description: z.string().max(280),
  icon: z.enum(Object.keys(HABIT_ICONS) as [HabitIcon, ...HabitIcon[]]),
  color: z.enum(HABIT_COLORS as [HabitColor, ...HabitColor[]]),
  frequency: z.enum(["daily", "weekly"]),
  targetPerWeek: z.number().int().min(1).max(7),
});
type Values = z.infer<typeof schema>;

type HabitDialogProps = { open: boolean; onOpenChange: (open: boolean) => void; habit?: Habit };

/** Create or edit a habit: what it is, how it looks, how often it counts. */
export const HabitDialog = ({ open, onOpenChange, habit }: HabitDialogProps) => {
  const create = useCreateHabit();
  const update = useUpdateHabit();
  const pending = create.isPending || update.isPending;
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    values: {
      name: habit?.name ?? "",
      description: habit?.description ?? "",
      icon: habit?.icon ?? "leaf",
      color: habit?.color ?? "ember",
      frequency: habit?.frequency ?? "daily",
      targetPerWeek: habit?.targetPerWeek ?? 3,
    },
  });
  const [frequency, color] = useWatch({ control, name: ["frequency", "color"] });

  const onSubmit = (values: Values) => {
    const done = () => {
      onOpenChange(false);
      toast.success(habit ? "Habit updated" : "Habit added", { description: values.name });
    };
    if (habit) update.mutate({ id: habit.id, ...values }, { onSuccess: done });
    else create.mutate(values, { onSuccess: done });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={habit ? "Edit habit" : "New habit"}
      description="Small and specific works best: “Read 20 pages”, not “Read more”."
      footer={
        <>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form="habit-form" variant="primary" loading={pending}>
            {habit ? "Save habit" : "Add habit"}
          </Button>
        </>
      }
    >
      <form id="habit-form" noValidate onSubmit={handleSubmit(onSubmit)} className="grid gap-5">
        <Field label="Name" htmlFor="habit-name" error={errors.name?.message}>
          <Input
            {...fieldA11y("habit-name", errors.name?.message)}
            {...register("name")}
            autoFocus
            autoComplete="off"
            placeholder="Read 20 pages"
          />
        </Field>
        <Field label="Why it matters (optional)" htmlFor="habit-description">
          <Input
            id="habit-description"
            {...register("description")}
            autoComplete="off"
            placeholder="One line to come back to"
          />
        </Field>
        <fieldset className="grid gap-1.5">
          <legend className="mb-1.5 text-xs font-medium text-fg-muted">Icon</legend>
          <Controller
            control={control}
            name="icon"
            render={({ field }) => (
              <div role="radiogroup" aria-label="Icon" className="flex flex-wrap gap-1.5">
                {(Object.keys(HABIT_ICONS) as HabitIcon[]).map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    role="radio"
                    aria-checked={field.value === icon}
                    aria-label={icon}
                    onClick={() => field.onChange(icon)}
                    className={cn(
                      "flex size-9 items-center justify-center rounded-md border transition-colors",
                      field.value === icon
                        ? "border-transparent text-white"
                        : "border-border text-fg-muted hover:bg-surface-2",
                    )}
                    style={field.value === icon ? { backgroundColor: hue(color) } : undefined}
                  >
                    <Icon name={HABIT_ICONS[icon]} size={17} />
                  </button>
                ))}
              </div>
            )}
          />
        </fieldset>
        <fieldset className="grid gap-1.5">
          <legend className="mb-1.5 text-xs font-medium text-fg-muted">Colour</legend>
          <Controller
            control={control}
            name="color"
            render={({ field }) => (
              <div role="radiogroup" aria-label="Colour" className="flex gap-2">
                {HABIT_COLORS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={field.value === option}
                    aria-label={option}
                    onClick={() => field.onChange(option)}
                    className={cn(
                      "size-7 rounded-full ring-offset-2 ring-offset-surface transition-shadow",
                      field.value === option && "ring-2 ring-fg",
                    )}
                    style={{ backgroundColor: hue(option) }}
                  />
                ))}
              </div>
            )}
          />
        </fieldset>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="How often" htmlFor="habit-frequency">
            <Controller
              control={control}
              name="frequency"
              render={({ field }) => (
                <Segmented
                  aria-label="How often"
                  value={field.value}
                  onValueChange={field.onChange}
                  options={[
                    { value: "daily", label: "Every day" },
                    { value: "weekly", label: "Times a week" },
                  ]}
                />
              )}
            />
          </Field>
          {frequency === "weekly" && (
            <Field label="Days per week" htmlFor="habit-target" hint="A week counts once it reaches this">
              <Controller
                control={control}
                name="targetPerWeek"
                render={({ field }) => (
                  <div className="flex gap-1" role="radiogroup" aria-label="Days per week">
                    {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                      <button
                        key={n}
                        type="button"
                        role="radio"
                        aria-checked={field.value === n}
                        onClick={() => field.onChange(n)}
                        className={cn(
                          "size-7 rounded-md border text-xs tabular-nums transition-colors",
                          field.value === n
                            ? "border-transparent bg-primary text-primary-fg"
                            : "border-border text-fg-muted hover:bg-surface-2",
                        )}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                )}
              />
            </Field>
          )}
        </div>
      </form>
    </Dialog>
  );
};
