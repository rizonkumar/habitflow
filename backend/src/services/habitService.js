import mongoose from "mongoose";
import { Habit, HabitCheckIn } from "../models/habitModel.js";
import { fail } from "../errors/appError.js";
import { errors } from "../constants/errors.js";
import { ACTIVITY } from "../constants/enums.js";
import { recordActivity } from "./activityService.js";
import { computeHabitStreak } from "../domain/habitStreak.js";
import { addDays } from "../domain/dates.js";

/** How far back check-ins are loaded: enough for long streaks and a year grid. */
const HISTORY_DAYS = 371;

const findOwnHabit = async (habitId, userId) => {
  const habit = mongoose.isValidObjectId(habitId)
    ? await Habit.findOne({ _id: habitId, userId })
    : null;
  if (!habit) throw fail(errors.habit.notFound);
  return habit;
};

const withStats = (habit, doneDays, today) => ({
  habit,
  doneDays,
  streak: computeHabitStreak({
    frequency: habit.frequency,
    targetPerWeek: habit.targetPerWeek,
    doneDays,
    today,
  }),
});

/** Active habits with their recent check-ins and streaks as of `today`. */
export const listHabits = async ({ userId, today, includeArchived = false }) => {
  const criteria = { userId };
  if (!includeArchived) criteria.archivedAt = null;
  const habits = await Habit.find(criteria).sort({ order: 1, createdAt: 1 });

  const checkIns = await HabitCheckIn.find(
    {
      habitId: { $in: habits.map((habit) => habit._id) },
      day: { $gte: addDays(today, -HISTORY_DAYS), $lte: today },
    },
    { habitId: 1, day: 1 },
  );
  const byHabit = new Map();
  for (const checkIn of checkIns) {
    const key = checkIn.habitId.toString();
    if (!byHabit.has(key)) byHabit.set(key, []);
    byHabit.get(key).push(checkIn.day);
  }
  return habits.map((habit) => withStats(habit, (byHabit.get(habit.id) ?? []).sort(), today));
};

export const createHabit = async ({ userId, ...fields }) => {
  const order = await Habit.countDocuments({ userId, archivedAt: null });
  return Habit.create({ ...fields, userId, order });
};

export const updateHabit = async ({ habitId, userId, archived, ...changes }) => {
  const habit = await findOwnHabit(habitId, userId);
  for (const field of [
    "name",
    "description",
    "color",
    "icon",
    "frequency",
    "targetPerWeek",
    "order",
  ]) {
    if (changes[field] !== undefined) habit[field] = changes[field];
  }
  if (archived !== undefined) habit.archivedAt = archived ? new Date() : null;
  await habit.save();
  return habit;
};

export const deleteHabit = async ({ habitId, userId }) => {
  const habit = await findOwnHabit(habitId, userId);
  await Promise.all([HabitCheckIn.deleteMany({ habitId: habit._id }), habit.deleteOne()]);
};

/**
 * Mark a day done or not done. Idempotent: checking a day that is already
 * checked is a no-op, so double taps can't double count.
 */
export const setCheckIn = async ({ habitId, userId, day, done, today }) => {
  const habit = await findOwnHabit(habitId, userId);
  if (day > today) throw fail(errors.habit.futureCheckIn);

  if (done) {
    const result = await HabitCheckIn.updateOne(
      { habitId: habit._id, day },
      { $setOnInsert: { habitId: habit._id, userId, day } },
      { upsert: true },
    );
    if (result.upsertedCount > 0) {
      await recordActivity(userId, ACTIVITY.habitChecked, { habitId, day });
    }
  } else {
    await HabitCheckIn.deleteOne({ habitId: habit._id, day });
  }

  const checkIns = await HabitCheckIn.find(
    { habitId: habit._id, day: { $gte: addDays(today, -HISTORY_DAYS) } },
    { day: 1 },
  );
  return withStats(habit, checkIns.map((c) => c.day).sort(), today);
};
