/** Enumerations shared by models, validators and serializers. */
export const PRIORITIES = ["low", "medium", "high"];
export const PROJECT_ROLES = ["admin", "editor", "viewer"];
export const PROJECT_TYPES = ["todo", "jira", "health", "mixed"];
export const TODO_STATUSES = ["todo", "completed"];
export const HEALTH_TYPES = ["water", "gym", "sleep", "diet", "custom"];
export const SLEEP_QUALITIES = ["low", "good", "excellent"];
export const MEAL_TYPES = ["breakfast", "lunch", "dinner", "snack"];
export const HABIT_FREQUENCIES = ["daily", "weekly"];
export const HABIT_COLORS = ["ember", "moss", "sky", "iris", "rose", "sand"];
export const HABIT_ICONS = [
  "book",
  "dumbbell",
  "water",
  "moon",
  "code",
  "leaf",
  "pen",
  "run",
  "music",
  "heart",
];
export const THEMES = ["system", "light", "dark"];

/** Kinds written to the activity log. */
export const ACTIVITY = Object.freeze({
  todoCompleted: "todo.completed",
  taskCompleted: "board.task.completed",
  healthLogged: "health.log.created",
  habitChecked: "habit.checked",
  focusCompleted: "focus.completed",
});
