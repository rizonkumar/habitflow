import mongoose from "mongoose";
import { FocusSession } from "../models/focusSessionModel.js";
import { Todo } from "../models/todoModel.js";
import { fail } from "../errors/appError.js";
import { errors } from "../constants/errors.js";
import { ACTIVITY } from "../constants/enums.js";
import { recordActivity } from "./activityService.js";

export const createSession = async ({ userId, todoId, ...fields }) => {
  if (todoId && !(await Todo.exists({ _id: todoId, ownerId: userId }))) {
    throw fail(errors.todo.notFound);
  }
  const session = await FocusSession.create({ ...fields, todoId, userId });
  if (session.completed) {
    await recordActivity(userId, ACTIVITY.focusCompleted, {
      sessionId: session.id,
      minutes: session.focusedMinutes,
    });
  }
  return session;
};

export const listSessions = async ({ userId, from, to }) => {
  const criteria = { userId };
  if (from || to) {
    criteria.startedAt = {};
    if (from) criteria.startedAt.$gte = new Date(from);
    if (to) criteria.startedAt.$lte = new Date(to);
  }
  return FocusSession.find(criteria).sort({ startedAt: -1 }).limit(500).populate("todoId", "title");
};

export const deleteSession = async ({ sessionId, userId }) => {
  const session = mongoose.isValidObjectId(sessionId)
    ? await FocusSession.findOne({ _id: sessionId, userId })
    : null;
  if (!session) throw fail(errors.focus.notFound);
  await session.deleteOne();
};
