import { z } from "zod";
import { dayKey, objectId, params, requiredText, text, todayQuery } from "./common.js";
import { HABIT_COLORS, HABIT_FREQUENCIES, HABIT_ICONS } from "../constants/enums.js";

const habitParams = { habitId: objectId };

const fields = {
  name: requiredText(60),
  description: text(280).optional(),
  color: z.enum(HABIT_COLORS).optional(),
  icon: z.enum(HABIT_ICONS).optional(),
  frequency: z.enum(HABIT_FREQUENCIES).optional(),
  targetPerWeek: z.number().int().min(1).max(7).optional(),
};

export const listHabitsSchema = z.object({
  query: todayQuery.extend({
    archived: z
      .enum(["true", "false"])
      .transform((v) => v === "true")
      .optional(),
  }),
});

export const createHabitSchema = z.object({ body: z.object(fields) });

export const updateHabitSchema = params(habitParams).extend({
  body: z.object({
    ...fields,
    name: fields.name.optional(),
    order: z.number().int().min(0).optional(),
    archived: z.boolean().optional(),
  }),
});

export const habitSchema = params(habitParams);

export const checkInSchema = params(habitParams).extend({
  body: z.object({ day: dayKey, done: z.boolean(), today: dayKey }),
});
