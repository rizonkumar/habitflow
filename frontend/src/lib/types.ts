/** Shapes returned by the HabitFlow API. Dates arrive as ISO strings. */

export type Priority = "low" | "medium" | "high";
export type ProjectRole = "admin" | "editor" | "viewer";
export type ProjectType = "todo" | "jira" | "health" | "mixed";
export type Theme = "system" | "light" | "dark";

export type User = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  preferences: {
    theme: Theme;
    focusMinutes: number;
    breakMinutes: number;
    dailyWaterGoal: number;
  };
  createdAt: string;
};

export type Project = {
  id: string;
  name: string;
  description: string;
  key: string;
  type: ProjectType;
  ownerId: string;
  members: { userId: string; role: ProjectRole }[];
  taskCount?: number;
  doneCount?: number;
  createdAt: string;
  updatedAt: string;
};

export type ProjectMember = {
  userId: string;
  role: ProjectRole;
  name: string;
  email: string;
  avatarUrl: string;
};

export type BoardColumn = {
  id: string;
  projectId: string;
  name: string;
  order: number;
  isDone: boolean;
};

export type BoardTask = {
  id: string;
  projectId: string;
  title: string;
  description: string;
  statusColumnId: string;
  assigneeId: string | null;
  priority: Priority;
  tags: string[];
  dueDate: string | null;
  order: number;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Board = {
  project: Project;
  role: ProjectRole;
  columns: BoardColumn[];
  tasks: BoardTask[];
};

export type RecurrenceFrequency = "daily" | "weekly" | "monthly";
export type Recurrence = { frequency: RecurrenceFrequency; interval: number };

export type Todo = {
  id: string;
  title: string;
  description: string;
  projectId: string | null;
  status: "todo" | "completed";
  dueDate: string | null;
  priority: Priority;
  tags: string[];
  recurrence: Recurrence | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type HabitColor = "ember" | "moss" | "sky" | "iris" | "rose" | "sand";
export type HabitIcon = "book" | "dumbbell" | "water" | "moon" | "code" | "leaf" | "pen" | "run" | "music" | "heart";

export type Habit = {
  id: string;
  name: string;
  description: string;
  color: HabitColor;
  icon: HabitIcon;
  frequency: "daily" | "weekly";
  targetPerWeek: number;
  order: number;
  archived: boolean;
  doneDays: string[];
  streak: { current: number; longest: number };
  createdAt: string;
};

export type FocusSession = {
  id: string;
  todoId: string | null;
  todoTitle: string | null;
  label: string;
  startedAt: string;
  endedAt: string;
  plannedMinutes: number;
  focusedMinutes: number;
  completed: boolean;
};

export type SleepQuality = "low" | "good" | "excellent";
export type MealType = "breakfast" | "lunch" | "dinner" | "snack";

type LogBase = { id: string; date: string; createdAt: string };
export type WaterLog = LogBase & { type: "water"; glasses: number; milliliters: number | null };
export type GymLog = LogBase & {
  type: "gym";
  workoutType: string;
  durationMinutes: number;
  caloriesBurned: number | null;
  notes: string | null;
};
export type SleepLog = LogBase & {
  type: "sleep";
  bedtime: string;
  wakeTime: string;
  sleepDurationMinutes: number;
  quality: SleepQuality;
};
export type DietLog = LogBase & {
  type: "diet";
  mealType: MealType;
  calories: number;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
  description: string | null;
};
export type CustomLog = LogBase & { type: "custom"; name: string; value: number; unit: string };
export type HealthLog = WaterLog | GymLog | SleepLog | DietLog | CustomLog;
export type HealthLogType = HealthLog["type"];

export type Streak = {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
};

export type HeatmapDay = { day: string; count: number };

export type ExportKind = "todos" | "health" | "habits" | "focus";
