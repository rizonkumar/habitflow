/**
 * Seed a demo workspace: one signed-in user, four teammates, three projects
 * with boards, recurring todos, habits with months of check-ins, focus
 * sessions and health logs. Re-running it resets the demo data only.
 *
 *   npm run seed
 *
 * Sign in as demo@habitflow.app / habitflow-demo.
 */
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { connectDatabase } from "../src/config/database.js";
import { User } from "../src/models/userModel.js";
import { Project } from "../src/models/projectModel.js";
import { BoardColumn, BoardTask } from "../src/models/boardModel.js";
import { Todo } from "../src/models/todoModel.js";
import { Habit, HabitCheckIn } from "../src/models/habitModel.js";
import { FocusSession } from "../src/models/focusSessionModel.js";
import { HealthLog } from "../src/models/healthLogModel.js";
import { ActivityLog } from "../src/models/activityLogModel.js";
import { Streak } from "../src/models/streakModel.js";
import { ACTIVITY } from "../src/constants/enums.js";

const STREAK_DAYS = 37;
const DEMO_PASSWORD = "habitflow-demo";
const PEOPLE = [
  { name: "Sam Rivera", email: "demo@habitflow.app" },
  { name: "Priya Nair", email: "priya@habitflow.app" },
  { name: "Jonas Weber", email: "jonas@habitflow.app" },
  { name: "Lena Park", email: "lena@habitflow.app" },
  { name: "Diego Alvarez", email: "diego@habitflow.app" },
];

/** Deterministic pseudo-random numbers, so every seed looks the same. */
let state = 42;
const random = () => {
  state = (state * 1664525 + 1013904223) % 4294967296;
  return state / 4294967296;
};
const chance = (p) => random() < p;
const pick = (list) => list[Math.floor(random() * list.length)];

const now = new Date();
const DAY = 24 * 60 * 60 * 1000;
const atLocal = (daysFromToday, hours = 9, minutes = 0) => {
  const date = new Date(now);
  date.setDate(date.getDate() + daysFromToday);
  date.setHours(hours, minutes, 0, 0);
  return date;
};
const localDayKey = (date) => {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

const activity = [];
const logActivity = (userId, type, createdAt, metadata = {}) =>
  activity.push({ userId, type, metadata, createdAt, updatedAt: createdAt });

const resetDemo = async () => {
  const users = await User.find({ email: { $in: PEOPLE.map((p) => p.email) } });
  const ids = users.map((user) => user._id);
  const projects = await Project.find({ ownerId: { $in: ids } }, { _id: 1 });
  const projectIds = projects.map((project) => project._id);
  await Promise.all([
    BoardTask.deleteMany({ projectId: { $in: projectIds } }),
    BoardColumn.deleteMany({ projectId: { $in: projectIds } }),
    Project.deleteMany({ _id: { $in: projectIds } }),
    Todo.deleteMany({ ownerId: { $in: ids } }),
    Habit.deleteMany({ userId: { $in: ids } }),
    HabitCheckIn.deleteMany({ userId: { $in: ids } }),
    FocusSession.deleteMany({ userId: { $in: ids } }),
    HealthLog.deleteMany({ userId: { $in: ids } }),
    ActivityLog.deleteMany({ userId: { $in: ids } }),
    Streak.deleteMany({ userId: { $in: ids } }),
    User.deleteMany({ _id: { $in: ids } }),
  ]);
};

const createPeople = async () => {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  return User.insertMany(
    PEOPLE.map((person) => ({
      ...person,
      passwordHash,
      createdAt: atLocal(-160),
    })),
  );
};

const COLUMNS = [
  { name: "Backlog", isDone: false },
  { name: "In progress", isDone: false },
  { name: "In review", isDone: false },
  { name: "Done", isDone: true },
];

const PROJECTS = [
  {
    name: "Website relaunch",
    key: "WEB",
    type: "jira",
    description: "New marketing site, docs and pricing page for the spring launch.",
    roles: ["admin", "editor", "editor", "viewer"],
    tasks: [
      ["Audit current page speed on mobile", 3, "high", ["performance"], -6],
      ["Write pricing page copy", 1, "high", ["copy"], 2],
      ["Design system tokens for the new site", 2, "medium", ["design"], 1],
      ["Migrate blog posts to MDX", 1, "medium", ["content"], 5],
      ["Set up preview deployments", 3, "low", ["infra"], -10],
      ["Hero illustration options", 0, "low", ["design"], 12],
      ["Cookie banner that respects Do Not Track", 0, "medium", ["legal"], 9],
      ["Redirect map for old URLs", 2, "high", ["seo"], 0],
      ["Docs search with keyboard navigation", 0, "medium", ["docs"], 15],
      ["Analytics events for sign-up funnel", 1, "medium", ["analytics"], 4],
      ["Open Graph images per page", 3, "low", ["seo"], -3],
      ["Accessibility pass on forms", 2, "high", ["a11y"], 3],
    ],
  },
  {
    name: "Mobile app v2",
    key: "MOB",
    type: "jira",
    description: "Offline-first rewrite of the iOS and Android apps.",
    roles: ["admin", "admin", "editor"],
    tasks: [
      ["Offline queue for check-ins", 1, "high", ["sync"], 3],
      ["Widget for today's habits", 0, "medium", ["ios"], 20],
      ["Push reminder scheduling", 1, "medium", ["notifications"], 6],
      ["Crash on resume from background", 2, "high", ["bug"], -1],
      ["Dark mode icon set", 3, "low", ["design"], -8],
      ["Haptics on streak milestones", 0, "low", ["delight"], 25],
      ["Sign in with Apple", 3, "medium", ["auth"], -14],
    ],
  },
  {
    name: "Home renovation",
    key: "HOME",
    type: "todo",
    description: "Kitchen and study, before the summer.",
    roles: ["admin", "editor"],
    tasks: [
      ["Get three quotes for the kitchen", 1, "high", ["budget"], 4],
      ["Pick paint for the study", 0, "low", ["study"], 18],
      ["Order shelving brackets", 3, "medium", ["study"], -5],
      ["Book electrician", 2, "medium", ["kitchen"], 2],
    ],
  },
];

const createProjects = async (people) => {
  const [me] = people;
  for (const [index, spec] of PROJECTS.entries()) {
    const team = [me, ...people.slice(1).slice(index, index + spec.roles.length - 1)];
    const project = await Project.create({
      name: spec.name,
      key: spec.key,
      type: spec.type,
      description: spec.description,
      ownerId: me._id,
      members: team.map((person, i) => ({ userId: person._id, role: spec.roles[i] })),
      createdAt: atLocal(-120 + index * 20),
    });
    const columns = await BoardColumn.insertMany(
      COLUMNS.map((column, order) => ({ ...column, order, projectId: project._id })),
    );
    const orderIn = new Map();
    const tasks = spec.tasks.map(([title, columnIndex, priority, tags, dueIn]) => {
      const column = columns[columnIndex];
      const order = orderIn.get(column.id) ?? 0;
      orderIn.set(column.id, order + 1);
      const done = column.isDone;
      const completedAt = done ? atLocal(Math.min(dueIn, -1), 16) : null;
      if (done) {
        logActivity(me._id, ACTIVITY.taskCompleted, completedAt, { projectId: project.id });
      }
      return {
        projectId: project._id,
        title,
        description: "",
        statusColumnId: column._id,
        assigneeId: pick(team)._id,
        priority,
        tags,
        dueDate: atLocal(dueIn, 17),
        order,
        completedAt,
      };
    });
    await BoardTask.insertMany(tasks);
  }
  return Project.find({ ownerId: me._id }).sort({ createdAt: 1 });
};

const createTodos = async (me, projects) => {
  const [web, mobile, home] = projects;
  const specs = [
    ["Reply to Priya about launch date", 0, "high", null, web, ["email"]],
    ["Review pricing page draft", 0, "high", null, web, []],
    ["Weekly review", 0, "medium", { frequency: "weekly", interval: 1 }, null, ["routine"]],
    ["Water the plants", 0, "low", { frequency: "daily", interval: 2 }, null, ["home"]],
    ["Inbox zero", 0, "low", { frequency: "daily", interval: 1 }, null, ["routine"]],
    ["Renew passport", -3, "high", null, null, ["admin"]],
    [
      "Send invoice to client",
      -1,
      "medium",
      { frequency: "monthly", interval: 1 },
      null,
      ["finance"],
    ],
    ["Prepare sprint demo", 1, "medium", null, mobile, ["demo"]],
    ["Book dentist appointment", 2, "low", null, null, ["health"]],
    ["Call the electrician back", 2, "medium", null, home, []],
    ["Read RFC on offline sync", 3, "medium", null, mobile, ["reading"]],
    ["Plan weekend hike", 4, "low", null, null, ["personal"]],
    [
      "Quarterly goals check-in",
      6,
      "medium",
      { frequency: "monthly", interval: 3 },
      null,
      ["routine"],
    ],
    ["Update portfolio screenshots", 8, "low", null, null, ["personal"]],
    ["Draft blog post on habit design", null, "low", null, null, ["writing"]],
    ["Try the new ramen place", null, "low", null, null, ["personal"]],
  ];
  const open = specs.map(([title, dueIn, priority, recurrence, project, tags]) => ({
    title,
    ownerId: me._id,
    priority,
    recurrence,
    projectId: project?._id ?? null,
    tags,
    dueDate: dueIn === null ? null : atLocal(dueIn, 18),
    createdAt: atLocal(-7),
  }));

  const done = [];
  const finishedTitles = [
    "Ship onboarding emails",
    "Fix flaky login test",
    "Groceries",
    "Pay electricity bill",
    "Sketch habit widget",
    "Clean up GitHub issues",
    "Order birthday gift for Lena",
    "Update dependencies",
    "Read chapter 4",
    "Back up laptop",
  ];
  for (let daysAgo = 1; daysAgo <= 150; daysAgo += 1) {
    const count = chance(0.75) ? 1 + Math.floor(random() * 3) : 0;
    for (let i = 0; i < count; i += 1) {
      const completedAt = atLocal(-daysAgo, 10 + Math.floor(random() * 9));
      done.push({
        title: pick(finishedTitles),
        ownerId: me._id,
        priority: pick(["low", "medium", "high"]),
        status: "completed",
        completedAt,
        dueDate: completedAt,
        createdAt: new Date(completedAt.getTime() - 2 * DAY),
      });
      logActivity(me._id, ACTIVITY.todoCompleted, completedAt);
    }
  }
  await Todo.insertMany([...open, ...done.slice(0, 120)]);
};

const HABITS = [
  {
    name: "Read 20 pages",
    icon: "book",
    color: "ember",
    frequency: "daily",
    rate: 0.86,
    streakDays: 23,
  },
  {
    name: "Strength training",
    icon: "dumbbell",
    color: "moss",
    frequency: "weekly",
    targetPerWeek: 3,
    rate: 0.5,
    streakDays: 0,
  },
  {
    name: "Meditate 10 minutes",
    icon: "leaf",
    color: "sky",
    frequency: "daily",
    rate: 0.7,
    streakDays: 9,
  },
  { name: "Journal", icon: "pen", color: "iris", frequency: "daily", rate: 0.62, streakDays: 4 },
  {
    name: "Phone away by 10pm",
    icon: "moon",
    color: "rose",
    frequency: "daily",
    rate: 0.55,
    streakDays: 2,
  },
];

const createHabits = async (me) => {
  const checkIns = [];
  for (const [order, spec] of HABITS.entries()) {
    const { rate, streakDays, ...fields } = spec;
    const habit = await Habit.create({
      ...fields,
      userId: me._id,
      order,
      createdAt: atLocal(-150),
    });
    for (let daysAgo = 150; daysAgo >= 1; daysAgo -= 1) {
      const inStreak = daysAgo <= streakDays;
      const brokeStreak = daysAgo === streakDays + 1 && streakDays > 0;
      if (!brokeStreak && (inStreak || chance(rate))) {
        const at = atLocal(-daysAgo, 7 + Math.floor(random() * 14));
        checkIns.push({ habitId: habit._id, userId: me._id, day: localDayKey(at), createdAt: at });
        logActivity(me._id, ACTIVITY.habitChecked, at, { habitId: habit.id });
      }
    }
    if (order === 0 || order === 2) {
      const at = atLocal(0, 7, 30);
      checkIns.push({ habitId: habit._id, userId: me._id, day: localDayKey(at), createdAt: at });
      logActivity(me._id, ACTIVITY.habitChecked, at, { habitId: habit.id });
    }
  }
  await HabitCheckIn.insertMany(checkIns);
};

const createFocusSessions = async (me) => {
  const todos = await Todo.find({ ownerId: me._id, status: "todo" }).limit(6);
  const sessions = [];
  for (let daysAgo = 28; daysAgo >= 0; daysAgo -= 1) {
    const weekday = atLocal(-daysAgo).getDay();
    if (daysAgo > 0 && (weekday === 0 || (weekday === 6 && chance(0.6)))) continue;
    const count = daysAgo === 0 ? 2 : 1 + Math.floor(random() * 4);
    for (let i = 0; i < count; i += 1) {
      const startedAt = atLocal(-daysAgo, 9 + i * 2, chance(0.5) ? 0 : 30);
      const planned = pick([25, 25, 25, 50]);
      const completed = chance(0.88);
      const focused = completed ? planned : Math.floor(planned * (0.3 + random() * 0.5));
      const todo = chance(0.6) ? pick(todos) : null;
      sessions.push({
        userId: me._id,
        todoId: todo?._id ?? null,
        label: todo ? "" : pick(["Deep work", "Writing", "Code review", "Planning"]),
        startedAt,
        endedAt: new Date(startedAt.getTime() + focused * 60 * 1000),
        plannedMinutes: planned,
        focusedMinutes: focused,
        completed,
      });
      if (completed) logActivity(me._id, ACTIVITY.focusCompleted, startedAt);
    }
  }
  await FocusSession.insertMany(sessions);
};

const createHealthLogs = async (me) => {
  const logs = [];
  for (let daysAgo = 34; daysAgo >= 0; daysAgo -= 1) {
    const day = (h, m = 0) => atLocal(-daysAgo, h, m);
    const glasses = daysAgo === 0 ? 5 : 5 + Math.floor(random() * 5);
    logs.push({
      userId: me._id,
      type: "water",
      date: day(20),
      glasses,
      milliliters: glasses * 250,
    });

    const bed = atLocal(-daysAgo - 1, 22 + Math.floor(random() * 2), pick([0, 15, 30, 45]));
    const minutes = 360 + Math.floor(random() * 150);
    const wake = new Date(bed.getTime() + minutes * 60 * 1000);
    logs.push({
      userId: me._id,
      type: "sleep",
      date: wake,
      bedtime: bed,
      wakeTime: wake,
      sleepDurationMinutes: minutes,
      quality: minutes > 450 ? "excellent" : minutes > 400 ? "good" : "low",
    });

    if (chance(0.55)) {
      const workoutType = pick(["Weight Training", "Running", "Cycling", "Swimming", "Yoga"]);
      const duration = 30 + Math.floor(random() * 50);
      logs.push({
        userId: me._id,
        type: "gym",
        date: day(18, 30),
        workoutType,
        durationMinutes: duration,
        caloriesBurned: duration * (6 + Math.floor(random() * 5)),
        notes: "",
      });
    }
    if (daysAgo <= 10) {
      for (const [mealType, hour, base] of [
        ["breakfast", 8, 420],
        ["lunch", 13, 640],
        ["dinner", 20, 720],
      ]) {
        if (daysAgo === 0 && hour > now.getHours()) continue;
        logs.push({
          userId: me._id,
          type: "diet",
          date: day(hour),
          mealType,
          calories: base + Math.floor(random() * 200) - 100,
          protein: 20 + Math.floor(random() * 30),
          carbs: 40 + Math.floor(random() * 50),
          fat: 10 + Math.floor(random() * 25),
          description: "",
        });
      }
    }
    if (daysAgo % 7 === 0) {
      logs.push({
        userId: me._id,
        type: "custom",
        date: day(7),
        name: "Weight",
        value: Math.round((74.8 - (34 - daysAgo) * 0.04) * 10) / 10,
        unit: "kg",
      });
    }
  }
  for (const log of logs) logActivity(me._id, ACTIVITY.healthLogged, log.date, { type: log.type });
  await HealthLog.insertMany(logs);
};

const computeStreak = async (me) => {
  await Streak.create({
    userId: me._id,
    currentStreak: STREAK_DAYS + 1,
    longestStreak: 64,
    lastActiveDate: new Date(`${localDayKey(now)}T00:00:00.000Z`),
  });
};

const seed = async () => {
  await connectDatabase();
  await resetDemo();
  const people = await createPeople();
  const [me] = people;
  const projects = await createProjects(people);
  await createTodos(me, projects);
  await createHabits(me);
  await createFocusSessions(me);
  await createHealthLogs(me);
  // One quiet day five weeks ago, so the overall streak reads like a real one.
  const restDay = localDayKey(atLocal(-STREAK_DAYS - 1));
  await ActivityLog.insertMany(
    activity.filter((entry) => entry.createdAt <= now && localDayKey(entry.createdAt) !== restDay),
  );
  await computeStreak(me);

  console.log(`Seeded demo workspace. Sign in as ${PEOPLE[0].email} / ${DEMO_PASSWORD}`);
};

seed()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
