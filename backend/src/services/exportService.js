import { Todo } from "../models/todoModel.js";
import { HealthLog } from "../models/healthLogModel.js";
import { Habit, HabitCheckIn } from "../models/habitModel.js";
import { FocusSession } from "../models/focusSessionModel.js";
import { Project } from "../models/projectModel.js";
import { toCsv } from "../domain/csv.js";

const recurrenceLabel = (recurrence) =>
  recurrence
    ? `every ${recurrence.interval > 1 ? `${recurrence.interval} ` : ""}${recurrence.frequency}`
    : "";

/** Each export: the columns it writes and how to load its rows. */
const EXPORTS = {
  todos: {
    columns: [
      ["title", "Title"],
      ["status", "Status"],
      ["priority", "Priority"],
      ["dueDate", "Due"],
      ["project", "Project"],
      ["tags", "Tags"],
      ["repeats", "Repeats"],
      ["completedAt", "Completed at"],
      ["createdAt", "Created at"],
    ],
    load: async (userId) => {
      const [todos, projects] = await Promise.all([
        Todo.find({ ownerId: userId }).sort({ createdAt: -1 }).lean(),
        Project.find({ "members.userId": userId }, { name: 1 }).lean(),
      ]);
      const names = new Map(projects.map((p) => [p._id.toString(), p.name]));
      return todos.map((todo) => ({
        ...todo,
        project: todo.projectId ? names.get(todo.projectId.toString()) : "",
        repeats: recurrenceLabel(todo.recurrence),
      }));
    },
  },
  health: {
    columns: [
      ["date", "Date"],
      ["type", "Type"],
      ["summary", "Summary"],
      ["value", "Value"],
      ["unit", "Unit"],
      ["notes", "Notes"],
    ],
    load: async (userId) => {
      const logs = await HealthLog.find({ userId }).sort({ date: -1 }).lean();
      return logs.map(describeHealthLog);
    },
  },
  habits: {
    columns: [
      ["day", "Day"],
      ["habit", "Habit"],
      ["frequency", "Frequency"],
    ],
    load: async (userId) => {
      const [habits, checkIns] = await Promise.all([
        Habit.find({ userId }).lean(),
        HabitCheckIn.find({ userId }).sort({ day: -1 }).lean(),
      ]);
      const byId = new Map(habits.map((h) => [h._id.toString(), h]));
      return checkIns.map((checkIn) => {
        const habit = byId.get(checkIn.habitId.toString());
        return {
          day: checkIn.day,
          habit: habit?.name ?? "Deleted habit",
          frequency: habit?.frequency ?? "",
        };
      });
    },
  },
  focus: {
    columns: [
      ["startedAt", "Started at"],
      ["label", "Label"],
      ["todo", "Todo"],
      ["plannedMinutes", "Planned minutes"],
      ["focusedMinutes", "Focused minutes"],
      ["completed", "Completed"],
    ],
    load: async (userId) => {
      const sessions = await FocusSession.find({ userId })
        .sort({ startedAt: -1 })
        .populate("todoId", "title")
        .lean();
      return sessions.map((session) => ({
        ...session,
        todo: session.todoId?.title ?? "",
        completed: session.completed ? "yes" : "no",
      }));
    },
  },
};

export const EXPORT_KINDS = Object.keys(EXPORTS);

function describeHealthLog(log) {
  const base = { date: log.date, type: log.type, notes: "" };
  switch (log.type) {
    case "water":
      return { ...base, summary: "Water", value: log.glasses, unit: "glasses" };
    case "gym":
      return {
        ...base,
        summary: log.workoutType,
        value: log.durationMinutes,
        unit: "minutes",
        notes: log.notes,
      };
    case "sleep":
      return {
        ...base,
        summary: `Sleep (${log.quality})`,
        value: log.sleepDurationMinutes,
        unit: "minutes",
      };
    case "diet":
      return {
        ...base,
        summary: log.mealType,
        value: log.calories,
        unit: "kcal",
        notes: log.description,
      };
    default:
      return { ...base, summary: log.name, value: log.value, unit: log.unit };
  }
}

export const buildExport = async ({ userId, kind }) => {
  const { columns, load } = EXPORTS[kind];
  const rows = await load(userId);
  return toCsv(
    rows,
    columns.map(([key, header]) => ({ key, header })),
  );
};
