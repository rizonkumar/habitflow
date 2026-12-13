import { z } from "zod";
import { isoDate, objectId, params, priority, requiredText, tags, text } from "./common.js";
import { TODO_STATUSES } from "../constants/enums.js";
import { RECURRENCE_FREQUENCIES } from "../domain/recurrence.js";

const todoParams = { todoId: objectId };

const recurrence = z
  .object({
    frequency: z.enum(RECURRENCE_FREQUENCIES),
    interval: z.number().int().min(1).max(365).default(1),
  })
  .nullable();

const fields = {
  title: requiredText(200),
  description: text(5000).optional(),
  projectId: objectId.nullable().optional(),
  dueDate: isoDate.nullable().optional(),
  priority: priority.optional(),
  tags: tags.optional(),
  recurrence: recurrence.optional(),
};

export const createTodoSchema = z.object({ body: z.object(fields) });

export const listTodoSchema = z.object({
  query: z.object({
    projectId: z.union([objectId, z.literal("none")]).optional(),
    status: z.enum(TODO_STATUSES).optional(),
    from: z.iso.datetime({ offset: true }).optional(),
    to: z.iso.datetime({ offset: true }).optional(),
    search: text(100).optional(),
  }),
});

export const updateTodoSchema = params(todoParams).extend({
  body: z.object({ ...fields, title: fields.title.optional() }),
});

export const toggleTodoSchema = params(todoParams).extend({
  body: z.object({ status: z.enum(TODO_STATUSES).optional() }),
});

export const todoSchema = params(todoParams);
