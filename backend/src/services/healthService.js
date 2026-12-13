import mongoose from "mongoose";
import { HealthLog } from "../models/healthLogModel.js";
import { fail } from "../errors/appError.js";
import { errors } from "../constants/errors.js";
import { ACTIVITY } from "../constants/enums.js";
import { recordActivity } from "./activityService.js";
import { sleepMinutes } from "../domain/sleep.js";

/** Fields each log type stores; anything else in the payload is ignored. */
const FIELDS = {
  water: ["glasses", "milliliters"],
  gym: ["workoutType", "durationMinutes", "caloriesBurned", "notes"],
  sleep: ["bedtime", "wakeTime", "quality"],
  diet: ["mealType", "calories", "protein", "carbs", "fat", "description"],
  custom: ["name", "value", "unit"],
};

const applyFields = (log, fields) => {
  for (const key of FIELDS[log.type]) {
    if (fields[key] !== undefined) log[key] = fields[key];
  }
  if (log.type === "sleep") {
    const minutes = sleepMinutes(log.bedtime, log.wakeTime);
    if (minutes === null) throw fail(errors.health.invalidSleep);
    log.sleepDurationMinutes = minutes;
  }
};

const findOwnLog = async (logId, userId) => {
  const log = mongoose.isValidObjectId(logId)
    ? await HealthLog.findOne({ _id: logId, userId })
    : null;
  if (!log) throw fail(errors.health.notFound);
  return log;
};

export const createLog = async ({ userId, type, date, ...fields }) => {
  const log = new HealthLog({ userId, type, date: date ?? new Date() });
  applyFields(log, fields);
  await log.save();
  await recordActivity(userId, ACTIVITY.healthLogged, { logId: log.id, type });
  return log;
};

export const listLogs = async ({ userId, type, from, to }) => {
  const criteria = { userId };
  if (type) criteria.type = type;
  if (from || to) {
    criteria.date = {};
    if (from) criteria.date.$gte = new Date(from);
    if (to) criteria.date.$lte = new Date(to);
  }
  return HealthLog.find(criteria).sort({ date: -1 }).limit(2000);
};

export const updateLog = async ({ logId, userId, date, ...fields }) => {
  const log = await findOwnLog(logId, userId);
  if (date) log.date = date;
  applyFields(log, fields);
  await log.save();
  return log;
};

export const deleteLog = async ({ logId, userId }) => {
  const log = await findOwnLog(logId, userId);
  await log.deleteOne();
};
