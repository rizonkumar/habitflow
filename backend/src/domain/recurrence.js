/**
 * Recurring todos. When a recurring todo is completed, the next one is
 * created with its due date moved forward by the rule.
 */

export const RECURRENCE_FREQUENCIES = ["daily", "weekly", "monthly"];

const lastDayOfMonth = (year, month) => new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

/**
 * The next due date after `from` for a rule like `{ frequency: "weekly",
 * interval: 2 }`. Monthly rules keep the day of the month and clamp it to the
 * month's length, so Jan 31 is followed by Feb 28 (or 29), then Mar 31.
 */
export const nextOccurrence = (from, { frequency, interval = 1, anchorDay }) => {
  const date = new Date(from);
  const step = Math.max(1, Math.trunc(interval));

  if (frequency === "daily") {
    date.setUTCDate(date.getUTCDate() + step);
    return date;
  }
  if (frequency === "weekly") {
    date.setUTCDate(date.getUTCDate() + 7 * step);
    return date;
  }
  if (frequency === "monthly") {
    const day = anchorDay ?? date.getUTCDate();
    const targetMonth = date.getUTCMonth() + step;
    const year = date.getUTCFullYear() + Math.floor(targetMonth / 12);
    const month = ((targetMonth % 12) + 12) % 12;
    const clamped = Math.min(day, lastDayOfMonth(year, month));
    date.setUTCFullYear(year, month, clamped);
    return date;
  }
  throw new Error(`Unknown recurrence frequency: ${frequency}`);
};

/**
 * The due date for the next copy of a completed recurring todo. It is never
 * in the past: completing a long-overdue daily todo schedules the next one
 * for after today, not for some day that has already gone.
 */
export const nextDueDate = ({ dueDate, recurrence, now = new Date() }) => {
  const anchorDay = dueDate ? new Date(dueDate).getUTCDate() : undefined;
  let next = nextOccurrence(dueDate ?? now, { ...recurrence, anchorDay });
  while (next.getTime() <= now.getTime()) {
    next = nextOccurrence(next, { ...recurrence, anchorDay });
  }
  return next;
};
