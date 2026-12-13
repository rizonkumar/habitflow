import { z } from "zod";
import { isoDate, objectId, params, requiredText, text } from "./common.js";
import { HEALTH_TYPES, MEAL_TYPES, SLEEP_QUALITIES } from "../constants/enums.js";

const amount = z.number().min(0).max(100000);

const shapes = {
  water: {
    glasses: z.number().int().min(0).max(50),
    milliliters: amount.optional(),
  },
  gym: {
    workoutType: requiredText(60),
    durationMinutes: z.number().int().min(1).max(1440),
    caloriesBurned: amount.optional(),
    notes: text(500).optional(),
  },
  sleep: {
    bedtime: isoDate,
    wakeTime: isoDate,
    quality: z.enum(SLEEP_QUALITIES),
  },
  diet: {
    mealType: z.enum(MEAL_TYPES),
    calories: amount,
    protein: amount.optional(),
    carbs: amount.optional(),
    fat: amount.optional(),
    description: text(500).optional(),
  },
  custom: {
    name: requiredText(60),
    value: z.number().min(-100000).max(100000),
    unit: requiredText(20),
  },
};

const createBody = z.discriminatedUnion(
  "type",
  HEALTH_TYPES.map((type) =>
    z.object({ type: z.literal(type), date: isoDate.optional(), ...shapes[type] }),
  ),
);

/** Updates accept any field of any type; the service keeps only the log's own. */
const updateBody = z
  .object(
    Object.fromEntries(
      Object.values(shapes)
        .flatMap((shape) => Object.entries(shape))
        .map(([key, schema]) => [key, schema.optional()]),
    ),
  )
  .extend({ date: isoDate.optional() });

const logParams = { logId: objectId };

export const createHealthLogSchema = z.object({ body: createBody });

export const listHealthLogsSchema = z.object({
  query: z.object({
    type: z.enum(HEALTH_TYPES).optional(),
    from: z.iso.datetime({ offset: true }).optional(),
    to: z.iso.datetime({ offset: true }).optional(),
  }),
});

export const updateHealthLogSchema = params(logParams).extend({ body: updateBody });

export const healthLogSchema = params(logParams);
