import { z } from "zod";
import { isoDate, objectId, params, text } from "./common.js";

export const createSessionSchema = z.object({
  body: z
    .object({
      todoId: objectId.nullable().optional(),
      label: text(120).optional(),
      startedAt: isoDate,
      endedAt: isoDate,
      plannedMinutes: z.number().int().min(1).max(240),
      focusedMinutes: z.number().int().min(0).max(240),
      completed: z.boolean().default(true),
    })
    .refine((body) => body.endedAt > body.startedAt, {
      message: "endedAt must be after startedAt",
      path: ["endedAt"],
    }),
});

export const listSessionsSchema = z.object({
  query: z.object({
    from: z.iso.datetime({ offset: true }).optional(),
    to: z.iso.datetime({ offset: true }).optional(),
  }),
});

export const sessionSchema = params({ sessionId: objectId });
