import mongoose from "mongoose";
import { THEMES } from "../constants/enums.js";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true, select: false },
    avatarUrl: { type: String, default: "" },
    refreshTokenVersion: { type: Number, default: 0 },
    preferences: {
      theme: { type: String, enum: THEMES, default: "system" },
      focusMinutes: { type: Number, min: 5, max: 120, default: 25 },
      breakMinutes: { type: Number, min: 1, max: 60, default: 5 },
      dailyWaterGoal: { type: Number, min: 1, max: 30, default: 8 },
    },
  },
  { timestamps: true },
);

export const User = mongoose.model("User", userSchema);
