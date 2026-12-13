/**
 * Calendar-day helpers built on "day keys" (YYYY-MM-DD strings).
 *
 * A day key names a calendar day in the user's own time zone, so a check-in
 * made late at night in Delhi still lands on the right day. All arithmetic is
 * done in UTC on midnight timestamps, which never crosses a DST boundary.
 */

const DAY_MS = 24 * 60 * 60 * 1000;
const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;

const pad = (value) => String(value).padStart(2, "0");

export const isDayKey = (value) => {
  if (typeof value !== "string" || !DAY_KEY.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && toDayKey(date) === value;
};

/** The UTC calendar day of a Date, as a day key. */
export const toDayKey = (date) =>
  `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;

export const dayKeyToDate = (key) => new Date(`${key}T00:00:00.000Z`);

export const addDays = (key, amount) =>
  toDayKey(new Date(dayKeyToDate(key).getTime() + amount * DAY_MS));

/** Whole days from `from` to `to` (positive when `to` is later). */
export const diffDays = (from, to) =>
  Math.round((dayKeyToDate(to).getTime() - dayKeyToDate(from).getTime()) / DAY_MS);

/** The Monday that starts the ISO week containing `key`. */
export const startOfWeek = (key) => {
  const weekday = dayKeyToDate(key).getUTCDay(); // 0 = Sunday
  const offset = (weekday + 6) % 7;
  return addDays(key, -offset);
};

/** Every day key from `from` to `to`, inclusive. */
export const eachDay = (from, to) => {
  const days = [];
  for (let key = from; key <= to; key = addDays(key, 1)) {
    days.push(key);
  }
  return days;
};
