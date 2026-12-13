import {
  addDays,
  differenceInCalendarDays,
  endOfDay,
  format,
  formatDistanceToNowStrict,
  isThisYear,
  isToday,
  isTomorrow,
  isYesterday,
  parseISO,
  startOfDay,
} from "date-fns";

/** The user's calendar day for a date, as YYYY-MM-DD (the API's day key). */
export const dayKey = (date: Date = new Date()) => format(date, "yyyy-MM-dd");

export const fromDayKey = (key: string) => parseISO(key);

/** Minutes to add to UTC to reach local time (IST → 330). */
export const utcOffsetMinutes = () => -new Date().getTimezoneOffset();

export const toDate = (value: string | Date) => (typeof value === "string" ? parseISO(value) : value);

/** "Today", "Tomorrow", "Yesterday", "Mon 16", "Mar 3", "Mar 3, 2025". */
export const formatDue = (value: string | Date) => {
  const date = toDate(value);
  if (isToday(date)) return "Today";
  if (isTomorrow(date)) return "Tomorrow";
  if (isYesterday(date)) return "Yesterday";
  const days = differenceInCalendarDays(date, new Date());
  if (days > 0 && days < 7) return format(date, "EEE d");
  return format(date, isThisYear(date) ? "MMM d" : "MMM d, yyyy");
};

export type DueState = "overdue" | "today" | "soon" | "later";

export const dueState = (value: string | Date): DueState => {
  const days = differenceInCalendarDays(toDate(value), new Date());
  if (days < 0) return "overdue";
  if (days === 0) return "today";
  if (days <= 2) return "soon";
  return "later";
};

export const formatTime = (value: string | Date) => format(toDate(value), "HH:mm");

export const formatRelative = (value: string | Date) => formatDistanceToNowStrict(toDate(value), { addSuffix: true });

/** 95 → "1h 35m", 40 → "40m". */
export const formatMinutes = (minutes: number) => {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
};

/** End of a local day, as an ISO string the API accepts. */
export const endOfDayIso = (date: Date) => endOfDay(date).toISOString();
export const startOfDayIso = (date: Date) => startOfDay(date).toISOString();

/** The last `count` day keys ending today, oldest first. */
export const lastDays = (count: number, today = new Date()) =>
  Array.from({ length: count }, (_, index) => dayKey(addDays(today, index - count + 1)));

export const greeting = (date = new Date()) => {
  const hour = date.getHours();
  if (hour < 5) return "Good night";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
};
