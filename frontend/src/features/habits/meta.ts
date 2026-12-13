import type { IconName } from "@/components/ui/icon";
import type { HabitColor, HabitIcon } from "@/lib/types";

export const HABIT_ICONS: Record<HabitIcon, IconName> = {
  book: "book",
  dumbbell: "dumbbell",
  water: "water",
  moon: "moon",
  code: "code",
  leaf: "leaf",
  pen: "pen",
  run: "run",
  music: "music",
  heart: "heart",
};

export const HABIT_COLORS: HabitColor[] = ["ember", "moss", "sky", "iris", "rose", "sand"];

/** The CSS colour of a habit's hue token. */
export const hue = (color: HabitColor) => `var(--hue-${color})`;

export const frequencyLabel = (habit: { frequency: "daily" | "weekly"; targetPerWeek: number }) =>
  habit.frequency === "daily" ? "Every day" : `${habit.targetPerWeek}× a week`;
