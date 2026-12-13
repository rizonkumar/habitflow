import type { IconName } from "@/components/ui/icon";
import { formatMinutes } from "@/lib/dates";
import type { HealthLog, HealthLogType, MealType, SleepQuality } from "@/lib/types";

export const HEALTH_TYPES: { value: HealthLogType; label: string; icon: IconName; hue: string }[] = [
  { value: "water", label: "Water", icon: "water", hue: "var(--hue-sky)" },
  { value: "sleep", label: "Sleep", icon: "sleep", hue: "var(--hue-iris)" },
  { value: "gym", label: "Workout", icon: "dumbbell", hue: "var(--hue-ember)" },
  { value: "diet", label: "Meal", icon: "diet", hue: "var(--hue-moss)" },
  { value: "custom", label: "Custom", icon: "activity", hue: "var(--hue-sand)" },
];

export const typeMeta = (type: HealthLogType) => HEALTH_TYPES.find((item) => item.value === type) ?? HEALTH_TYPES[0];

export const SLEEP_QUALITY_OPTIONS: { value: SleepQuality; label: string }[] = [
  { value: "low", label: "Restless" },
  { value: "good", label: "Good" },
  { value: "excellent", label: "Great" },
];

export const MEAL_OPTIONS: { value: MealType; label: string }[] = [
  { value: "breakfast", label: "Breakfast" },
  { value: "lunch", label: "Lunch" },
  { value: "dinner", label: "Dinner" },
  { value: "snack", label: "Snack" },
];

const labelOf = <T extends string>(options: { value: T; label: string }[], value: T) =>
  options.find((option) => option.value === value)?.label ?? value;

/** One line that says what a log recorded. */
export const summarize = (log: HealthLog): { title: string; detail: string | null } => {
  switch (log.type) {
    case "water":
      return {
        title: `${log.glasses} ${log.glasses === 1 ? "glass" : "glasses"} of water`,
        detail: log.milliliters ? `${log.milliliters} ml` : null,
      };
    case "sleep":
      return {
        title: `${formatMinutes(log.sleepDurationMinutes)} of sleep`,
        detail: labelOf(SLEEP_QUALITY_OPTIONS, log.quality),
      };
    case "gym":
      return {
        title: `${log.workoutType}, ${formatMinutes(log.durationMinutes)}`,
        detail:
          [log.caloriesBurned ? `${log.caloriesBurned} kcal` : null, log.notes].filter(Boolean).join(" · ") || null,
      };
    case "diet":
      return {
        title: `${labelOf(MEAL_OPTIONS, log.mealType)}, ${log.calories} kcal`,
        detail: [log.description, macros(log.protein, log.carbs, log.fat)].filter(Boolean).join(" · ") || null,
      };
    case "custom":
      return { title: `${log.name}: ${log.value} ${log.unit}`, detail: null };
  }
};

const macros = (protein: number | null, carbs: number | null, fat: number | null) => {
  const parts = [protein != null && `P ${protein}g`, carbs != null && `C ${carbs}g`, fat != null && `F ${fat}g`].filter(
    Boolean,
  );
  return parts.length ? parts.join(" ") : null;
};
