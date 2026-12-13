import { Streak } from "../models/streakModel.js";
import { diffDays, toDayKey } from "../domain/dates.js";

/** Move the overall "active days" streak forward for a day with activity. */
export const updateStreakOnActivity = async (userId, at = new Date()) => {
  const today = toDayKey(at);
  const streak = (await Streak.findOne({ userId })) ?? new Streak({ userId });

  const last = streak.lastActiveDate ? toDayKey(streak.lastActiveDate) : null;
  if (last === today) return streak;

  streak.currentStreak = last && diffDays(last, today) === 1 ? streak.currentStreak + 1 : 1;
  streak.longestStreak = Math.max(streak.longestStreak, streak.currentStreak);
  streak.lastActiveDate = new Date(`${today}T00:00:00.000Z`);
  await streak.save();
  return streak;
};

/**
 * The user's streak as of now. A streak whose last active day is older than
 * yesterday is reported as 0 rather than the stale stored number.
 */
export const getUserStreak = async (userId, now = new Date()) => {
  const streak = await Streak.findOne({ userId });
  if (!streak) {
    return { currentStreak: 0, longestStreak: 0, lastActiveDate: null };
  }
  const last = streak.lastActiveDate ? toDayKey(streak.lastActiveDate) : null;
  const alive = last !== null && diffDays(last, toDayKey(now)) <= 1;
  return {
    currentStreak: alive ? streak.currentStreak : 0,
    longestStreak: streak.longestStreak,
    lastActiveDate: streak.lastActiveDate,
  };
};
