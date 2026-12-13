import mongoose from "mongoose";
import { HEALTH_TYPES, MEAL_TYPES, SLEEP_QUALITIES } from "../constants/enums.js";

const healthLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: HEALTH_TYPES,
      required: true,
    },
    date: { type: Date, required: true },

    glasses: { type: Number },
    milliliters: { type: Number },

    workoutType: { type: String },
    durationMinutes: { type: Number },
    caloriesBurned: { type: Number },
    notes: { type: String },

    bedtime: { type: Date },
    wakeTime: { type: Date },
    sleepDurationMinutes: { type: Number },
    quality: { type: String, enum: SLEEP_QUALITIES },

    mealType: { type: String, enum: MEAL_TYPES },
    calories: { type: Number },
    protein: { type: Number },
    carbs: { type: Number },
    fat: { type: Number },
    description: { type: String },

    name: { type: String },
    value: { type: Number },
    unit: { type: String },
  },
  { timestamps: true },
);

healthLogSchema.index({ userId: 1, date: -1 });

export const HealthLog = mongoose.model("HealthLog", healthLogSchema);
