import { z } from "zod";
import { email, requiredText } from "./common.js";
import { THEMES } from "../constants/enums.js";

const password = z
  .string()
  .min(8, "Use at least 8 characters")
  .max(128, "Use at most 128 characters");

export const signUpSchema = z.object({
  body: z.object({ name: requiredText(80), email, password }),
});

export const loginSchema = z.object({
  body: z.object({ email, password: z.string().min(1).max(128) }),
});

export const updateProfileSchema = z.object({
  body: z.object({
    name: requiredText(80).optional(),
    preferences: z
      .object({
        theme: z.enum(THEMES).optional(),
        focusMinutes: z.number().int().min(5).max(120).optional(),
        breakMinutes: z.number().int().min(1).max(60).optional(),
        dailyWaterGoal: z.number().int().min(1).max(30).optional(),
      })
      .optional(),
  }),
});
