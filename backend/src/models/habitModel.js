import mongoose from "mongoose";
import { HABIT_COLORS, HABIT_FREQUENCIES, HABIT_ICONS } from "../constants/enums.js";

const { ObjectId } = mongoose.Schema.Types;

const habitSchema = new mongoose.Schema(
  {
    userId: { type: ObjectId, ref: "User", required: true },
    name: { type: String, required: true, trim: true, maxlength: 60 },
    description: { type: String, default: "", maxlength: 280 },
    color: { type: String, enum: HABIT_COLORS, default: "ember" },
    icon: { type: String, enum: HABIT_ICONS, default: "leaf" },
    frequency: { type: String, enum: HABIT_FREQUENCIES, default: "daily" },
    /** For weekly habits: check-ins needed for a week to count. */
    targetPerWeek: { type: Number, min: 1, max: 7, default: 3 },
    order: { type: Number, default: 0 },
    archivedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

habitSchema.index({ userId: 1, archivedAt: 1, order: 1 });

const habitCheckInSchema = new mongoose.Schema(
  {
    habitId: { type: ObjectId, ref: "Habit", required: true },
    userId: { type: ObjectId, ref: "User", required: true },
    /** Calendar day in the user's time zone, YYYY-MM-DD. */
    day: { type: String, required: true },
  },
  { timestamps: true },
);

habitCheckInSchema.index({ habitId: 1, day: 1 }, { unique: true });
habitCheckInSchema.index({ userId: 1, day: 1 });

export const Habit = mongoose.model("Habit", habitSchema);
export const HabitCheckIn = mongoose.model("HabitCheckIn", habitCheckInSchema);
