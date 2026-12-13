import mongoose from "mongoose";
import { ActivityLog } from "../models/activityLogModel.js";
import { updateStreakOnActivity } from "./streakService.js";
import { addDays, eachDay } from "../domain/dates.js";

/**
 * Record that the user finished something: bumps their overall streak and
 * writes a row for the heatmap. Failures are logged, never thrown, so a
 * bookkeeping hiccup can't fail the action the user just took.
 */
export const recordActivity = async (userId, type, metadata = {}) => {
  try {
    await Promise.all([
      ActivityLog.create({ userId, type, metadata }),
      updateStreakOnActivity(userId),
    ]);
  } catch (error) {
    console.error("Activity bookkeeping failed:", error.message);
  }
};

/**
 * Activity counts per day for the last `days` days, ending on `today`
 * (a day key in the user's time zone). `utcOffsetMinutes` shifts the
 * grouping so a 23:30 completion lands on the user's day, not UTC's.
 */
export const activityHeatmap = async ({ userId, today, days, utcOffsetMinutes }) => {
  const from = addDays(today, -(days - 1));
  const offsetMs = utcOffsetMinutes * 60 * 1000;
  const fromDate = new Date(new Date(`${from}T00:00:00.000Z`).getTime() - offsetMs);

  const rows = await ActivityLog.aggregate([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(userId),
        createdAt: { $gte: fromDate },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: {
            format: "%Y-%m-%d",
            date: { $add: ["$createdAt", offsetMs] },
          },
        },
        count: { $sum: 1 },
      },
    },
  ]);

  const counts = new Map(rows.map((row) => [row._id, row.count]));
  return eachDay(from, today).map((day) => ({ day, count: counts.get(day) ?? 0 }));
};
