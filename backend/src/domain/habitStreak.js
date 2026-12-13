import { addDays, diffDays, startOfWeek } from "./dates.js";

/**
 * Streaks for a habit, from the set of days it was done.
 *
 * Daily habits: the current streak counts back from today. If today is not
 * done yet, the streak still stands as long as yesterday was done, so the
 * count does not drop to zero first thing in the morning.
 *
 * Weekly habits: a week counts when it has at least `targetPerWeek`
 * check-ins. The current week counts once it reaches the target; until then
 * the streak runs from last week backwards.
 */
export const computeHabitStreak = ({ frequency, targetPerWeek = 1, doneDays, today }) => {
  const done = new Set(doneDays);
  if (frequency === "weekly") {
    return weeklyStreak(done, Math.max(1, targetPerWeek), today);
  }
  return dailyStreak(done, today);
};

const dailyStreak = (done, today) => {
  const sorted = [...done].filter((day) => day <= today).sort();

  let longest = 0;
  let run = 0;
  let previous = null;
  for (const day of sorted) {
    run = previous && diffDays(previous, day) === 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = day;
  }

  let cursor = done.has(today) ? today : addDays(today, -1);
  let current = 0;
  while (done.has(cursor)) {
    current += 1;
    cursor = addDays(cursor, -1);
  }

  return { current, longest };
};

const weeklyStreak = (done, target, today) => {
  const perWeek = new Map();
  for (const day of done) {
    if (day > today) continue;
    const week = startOfWeek(day);
    perWeek.set(week, (perWeek.get(week) ?? 0) + 1);
  }
  const metWeeks = [...perWeek.entries()]
    .filter(([, count]) => count >= target)
    .map(([week]) => week)
    .sort();

  let longest = 0;
  let run = 0;
  let previous = null;
  for (const week of metWeeks) {
    run = previous && diffDays(previous, week) === 7 ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = week;
  }

  const met = new Set(metWeeks);
  const thisWeek = startOfWeek(today);
  let cursor = met.has(thisWeek) ? thisWeek : addDays(thisWeek, -7);
  let current = 0;
  while (met.has(cursor)) {
    current += 1;
    cursor = addDays(cursor, -7);
  }

  return { current, longest };
};
