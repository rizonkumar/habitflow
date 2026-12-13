import mongoose from "mongoose";
import { z } from "zod";
import { isDayKey } from "../domain/dates.js";
import { PRIORITIES } from "../constants/enums.js";

export const objectId = z
  .string()
  .refine((value) => mongoose.isValidObjectId(value), { message: "Invalid id" });

export const dayKey = z.string().refine(isDayKey, { message: "Expected a date as YYYY-MM-DD" });

export const isoDate = z.iso.datetime({ offset: true }).transform((value) => new Date(value));

export const text = (max) => z.string().trim().max(max);
export const requiredText = (max) => text(max).min(1, "Required");

export const priority = z.preprocess(
  (value) => (typeof value === "string" ? value.toLowerCase() : value),
  z.enum(PRIORITIES),
);

export const tags = z
  .array(text(32).min(1))
  .max(10)
  .transform((list) => [...new Set(list.map((tag) => tag.toLowerCase()))]);

export const email = z.string().trim().toLowerCase().pipe(z.email());

/** Today in the caller's time zone, from `?today=YYYY-MM-DD`. */
export const todayQuery = z.object({ today: dayKey.optional() });

export const params = (shape) => z.object({ params: z.object(shape) });
