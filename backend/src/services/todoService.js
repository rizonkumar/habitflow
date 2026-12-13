import mongoose from "mongoose";
import { Todo } from "../models/todoModel.js";
import { fail } from "../errors/appError.js";
import { errors } from "../constants/errors.js";
import { ACTIVITY } from "../constants/enums.js";
import { loadProject } from "./accessService.js";
import { recordActivity } from "./activityService.js";
import { nextDueDate } from "../domain/recurrence.js";

/** Todos are personal: only their owner can see or change them. */
const findOwnTodo = async (todoId, ownerId) => {
  const todo = mongoose.isValidObjectId(todoId)
    ? await Todo.findOne({ _id: todoId, ownerId })
    : null;
  if (!todo) throw fail(errors.todo.notFound);
  return todo;
};

const ensureProject = async (projectId, userId) => {
  if (projectId) await loadProject(projectId, userId);
};

export const createTodo = async ({ ownerId, ...fields }) => {
  await ensureProject(fields.projectId, ownerId);
  return Todo.create({ ...fields, ownerId });
};

/**
 * List the owner's todos. `from`/`to` (ISO timestamps) filter by due date,
 * `search` matches title and tags.
 */
export const listTodos = async ({ ownerId, projectId, status, from, to, search }) => {
  const criteria = { ownerId };
  if (projectId === "none") criteria.projectId = null;
  else if (projectId) criteria.projectId = projectId;
  if (status) criteria.status = status;
  if (from || to) {
    criteria.dueDate = {};
    if (from) criteria.dueDate.$gte = new Date(from);
    if (to) criteria.dueDate.$lte = new Date(to);
  }
  if (search) {
    const pattern = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    criteria.$or = [{ title: pattern }, { tags: pattern }];
  }
  return Todo.find(criteria).sort({ status: 1, dueDate: 1, createdAt: -1 }).limit(1000);
};

export const updateTodo = async ({ todoId, ownerId, ...changes }) => {
  const todo = await findOwnTodo(todoId, ownerId);
  if (changes.projectId !== undefined) await ensureProject(changes.projectId, ownerId);
  for (const field of [
    "title",
    "description",
    "dueDate",
    "priority",
    "tags",
    "projectId",
    "recurrence",
  ]) {
    if (changes[field] !== undefined) todo[field] = changes[field];
  }
  await todo.save();
  return todo;
};

/**
 * Mark a todo done or not done. Completing a recurring todo creates its next
 * occurrence (once: re-completing the same todo does not create another).
 * Returns the todo and, when one was made, the next occurrence.
 */
export const setTodoStatus = async ({ todoId, ownerId, status }) => {
  const todo = await findOwnTodo(todoId, ownerId);
  const nextStatus = status ?? (todo.status === "todo" ? "completed" : "todo");
  if (nextStatus === todo.status) return { todo, next: null };

  todo.status = nextStatus;
  todo.completedAt = nextStatus === "completed" ? new Date() : null;

  let next = null;
  if (nextStatus === "completed" && todo.recurrence) {
    next = await createNextOccurrence(todo);
  }
  await todo.save();

  if (nextStatus === "completed") {
    await recordActivity(ownerId, ACTIVITY.todoCompleted, { todoId: todo.id });
  }
  return { todo, next };
};

/** The next copy of a recurring todo, unless one was already made. */
const createNextOccurrence = async (todo) => {
  if (await Todo.exists({ recurredFromId: todo._id })) return null;
  const recurrence = {
    frequency: todo.recurrence.frequency,
    interval: todo.recurrence.interval,
  };
  return Todo.create({
    title: todo.title,
    description: todo.description,
    projectId: todo.projectId,
    ownerId: todo.ownerId,
    priority: todo.priority,
    tags: todo.tags,
    recurrence,
    recurredFromId: todo._id,
    dueDate: nextDueDate({ dueDate: todo.dueDate, recurrence }),
  });
};

export const deleteTodo = async ({ todoId, ownerId }) => {
  const todo = await findOwnTodo(todoId, ownerId);
  await todo.deleteOne();
};
