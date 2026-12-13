import { z } from "zod";

export const RECURRENCE_OPTIONS = [
  { value: "none", label: "Doesn't repeat" },
  { value: "daily", label: "Every day" },
  { value: "weekdays-2", label: "Every 2 days" },
  { value: "weekly", label: "Every week" },
  { value: "biweekly", label: "Every 2 weeks" },
  { value: "monthly", label: "Every month" },
] as const;

export type RecurrenceChoice = (typeof RECURRENCE_OPTIONS)[number]["value"];

export const recurrenceFromChoice = (choice: RecurrenceChoice) => {
  switch (choice) {
    case "daily":
      return { frequency: "daily" as const, interval: 1 };
    case "weekdays-2":
      return { frequency: "daily" as const, interval: 2 };
    case "weekly":
      return { frequency: "weekly" as const, interval: 1 };
    case "biweekly":
      return { frequency: "weekly" as const, interval: 2 };
    case "monthly":
      return { frequency: "monthly" as const, interval: 1 };
    default:
      return null;
  }
};

export const choiceFromRecurrence = (recurrence: { frequency: string; interval: number } | null): RecurrenceChoice => {
  if (!recurrence) return "none";
  const { frequency, interval } = recurrence;
  if (frequency === "daily") return interval === 2 ? "weekdays-2" : "daily";
  if (frequency === "weekly") return interval === 2 ? "biweekly" : "weekly";
  return "monthly";
};

export const recurrenceLabel = (recurrence: { frequency: string; interval: number } | null) =>
  RECURRENCE_OPTIONS.find((option) => option.value === choiceFromRecurrence(recurrence))?.label ?? "";

export const todoFormSchema = z.object({
  title: z.string().trim().min(1, "Give the task a title").max(200, "Keep it under 200 characters"),
  description: z.string().max(5000).optional(),
  dueDate: z.string().nullable(),
  priority: z.enum(["low", "medium", "high"]),
  projectId: z.string(),
  repeat: z.enum(RECURRENCE_OPTIONS.map((option) => option.value) as [RecurrenceChoice, ...RecurrenceChoice[]]),
  tags: z.string().max(200),
});

export type TodoFormValues = z.infer<typeof todoFormSchema>;

export const NO_PROJECT = "none";

export const parseTags = (value: string) =>
  [
    ...new Set(
      value
        .split(",")
        .map((tag) => tag.trim().toLowerCase())
        .filter(Boolean),
    ),
  ].slice(0, 10);

/** Form values → API body. */
export const toTodoInput = (values: TodoFormValues) => ({
  title: values.title.trim(),
  description: values.description?.trim() ?? "",
  dueDate: values.dueDate,
  priority: values.priority,
  projectId: values.projectId === NO_PROJECT ? null : values.projectId,
  recurrence: recurrenceFromChoice(values.repeat),
  tags: parseTags(values.tags),
});
