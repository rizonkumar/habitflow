import { z } from "zod";
import { isoDate, objectId, params, priority, requiredText, tags, text } from "./common.js";

const projectParams = { projectId: objectId };
const taskParams = { taskId: objectId };
const columnParams = { projectId: objectId, columnId: objectId };

export const boardSchema = params(projectParams);

export const createTaskSchema = params(projectParams).extend({
  body: z.object({
    title: requiredText(200),
    description: text(5000).optional(),
    statusColumnId: objectId,
    assigneeId: objectId.nullable().optional(),
    priority: priority.optional(),
    tags: tags.optional(),
    dueDate: isoDate.nullable().optional(),
  }),
});

export const updateTaskSchema = params(taskParams).extend({
  body: z.object({
    title: requiredText(200).optional(),
    description: text(5000).optional(),
    priority: priority.optional(),
    tags: tags.optional(),
    dueDate: isoDate.nullable().optional(),
    assigneeId: objectId.nullable().optional(),
  }),
});

export const moveTaskSchema = params(taskParams).extend({
  body: z.object({
    statusColumnId: objectId.optional(),
    order: z.number().int().min(0).optional(),
  }),
});

export const taskSchema = params(taskParams);

export const createColumnSchema = params(projectParams).extend({
  body: z.object({ name: requiredText(40), isDone: z.boolean().default(false) }),
});

export const updateColumnSchema = params(columnParams).extend({
  body: z.object({
    name: requiredText(40).optional(),
    isDone: z.boolean().optional(),
    order: z.number().int().min(0).optional(),
  }),
});

export const columnSchema = params(columnParams);
