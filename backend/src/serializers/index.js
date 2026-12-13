/**
 * Shape documents for the API. Ids are strings, absent optional values are
 * null (never undefined), and internal fields never leave the server.
 */

const id = (value) => (value ? value.toString() : null);

export const serializeUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  avatarUrl: user.avatarUrl || "",
  preferences: {
    theme: user.preferences?.theme ?? "system",
    focusMinutes: user.preferences?.focusMinutes ?? 25,
    breakMinutes: user.preferences?.breakMinutes ?? 5,
    dailyWaterGoal: user.preferences?.dailyWaterGoal ?? 8,
  },
  createdAt: user.createdAt,
});

export const serializeProject = (project, extra = {}) => ({
  id: project.id,
  name: project.name,
  description: project.description,
  key: project.key || "HF",
  type: project.type,
  ownerId: id(project.ownerId),
  members: project.members.map((member) => ({
    userId: id(member.userId),
    role: member.role,
  })),
  createdAt: project.createdAt,
  updatedAt: project.updatedAt,
  ...extra,
});

export const serializeColumn = (column) => ({
  id: column.id,
  projectId: id(column.projectId),
  name: column.name,
  order: column.order,
  isDone: Boolean(column.isDone),
});

export const serializeTask = (task) => ({
  id: task.id,
  projectId: id(task.projectId),
  title: task.title,
  description: task.description,
  statusColumnId: id(task.statusColumnId),
  assigneeId: id(task.assigneeId),
  priority: task.priority,
  tags: task.tags ?? [],
  dueDate: task.dueDate ?? null,
  order: task.order,
  completedAt: task.completedAt ?? null,
  createdAt: task.createdAt,
  updatedAt: task.updatedAt,
});

export const serializeTodo = (todo) => ({
  id: todo.id,
  title: todo.title,
  description: todo.description,
  projectId: id(todo.projectId),
  status: todo.status,
  dueDate: todo.dueDate ?? null,
  priority: todo.priority,
  tags: todo.tags ?? [],
  recurrence: todo.recurrence
    ? { frequency: todo.recurrence.frequency, interval: todo.recurrence.interval }
    : null,
  completedAt: todo.completedAt ?? null,
  createdAt: todo.createdAt,
  updatedAt: todo.updatedAt,
});

const HEALTH_FIELDS = {
  water: ["glasses", "milliliters"],
  gym: ["workoutType", "durationMinutes", "caloriesBurned", "notes"],
  sleep: ["bedtime", "wakeTime", "sleepDurationMinutes", "quality"],
  diet: ["mealType", "calories", "protein", "carbs", "fat", "description"],
  custom: ["name", "value", "unit"],
};

export const serializeHealthLog = (log) => ({
  id: log.id,
  type: log.type,
  date: log.date,
  createdAt: log.createdAt,
  ...Object.fromEntries(
    (HEALTH_FIELDS[log.type] ?? []).map((field) => [field, log[field] ?? null]),
  ),
});

export const serializeHabit = ({ habit, doneDays, streak }) => ({
  id: habit.id,
  name: habit.name,
  description: habit.description,
  color: habit.color,
  icon: habit.icon,
  frequency: habit.frequency,
  targetPerWeek: habit.targetPerWeek,
  order: habit.order,
  archived: Boolean(habit.archivedAt),
  doneDays: doneDays ?? [],
  streak: streak ?? { current: 0, longest: 0 },
  createdAt: habit.createdAt,
});

export const serializeFocusSession = (session) => ({
  id: session.id,
  todoId: id(session.todoId?._id ?? session.todoId),
  todoTitle: session.todoId?.title ?? null,
  label: session.label,
  startedAt: session.startedAt,
  endedAt: session.endedAt,
  plannedMinutes: session.plannedMinutes,
  focusedMinutes: session.focusedMinutes,
  completed: session.completed,
});
