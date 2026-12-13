const MINUTE_MS = 60 * 1000;
const MAX_SLEEP_MINUTES = 24 * 60;

/**
 * Minutes between bedtime and wake time, or null when the pair is not a
 * plausible night (wake before bed, or longer than a day).
 */
export const sleepMinutes = (bedtime, wakeTime) => {
  const minutes = Math.round(
    (new Date(wakeTime).getTime() - new Date(bedtime).getTime()) / MINUTE_MS,
  );
  if (!Number.isFinite(minutes) || minutes <= 0 || minutes > MAX_SLEEP_MINUTES) {
    return null;
  }
  return minutes;
};
