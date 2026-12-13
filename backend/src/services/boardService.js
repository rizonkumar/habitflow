import mongoose from "mongoose";
import { BoardColumn, BoardTask } from "../models/boardModel.js";
import { fail } from "../errors/appError.js";
import { errors } from "../constants/errors.js";
import { ACTIVITY } from "../constants/enums.js";
import { loadProject, roleIn } from "./accessService.js";
import { recordActivity } from "./activityService.js";
import { isDoneColumn, planMove } from "../domain/boardOrder.js";

const DEFAULT_COLUMNS = [
  { name: "Backlog", isDone: false },
  { name: "In progress", isDone: false },
  { name: "In review", isDone: false },
  { name: "Done", isDone: true },
];

export const createDefaultColumns = async (projectId) => {
  const existing = await BoardColumn.countDocuments({ projectId });
  if (existing > 0) return;
  await BoardColumn.insertMany(
    DEFAULT_COLUMNS.map((column, order) => ({ ...column, projectId, order })),
  );
};

const findTask = async (taskId) => {
  const task = mongoose.isValidObjectId(taskId) ? await BoardTask.findById(taskId) : null;
  if (!task) throw fail(errors.board.taskNotFound);
  return task;
};

const findColumn = async (projectId, columnId) => {
  const column = mongoose.isValidObjectId(columnId)
    ? await BoardColumn.findOne({ _id: columnId, projectId })
    : null;
  if (!column) throw fail(errors.board.columnNotFound);
  return column;
};

const ensureAssignable = (project, assigneeId) => {
  if (assigneeId && !roleIn(project, assigneeId)) {
    throw fail(errors.board.assigneeNotMember);
  }
};

/** Keep `completedAt` in step with the column a task sits in. */
const syncCompletion = (task, column) => {
  const done = isDoneColumn(column);
  const wasDone = Boolean(task.completedAt);
  task.completedAt = done ? (task.completedAt ?? new Date()) : null;
  return done && !wasDone;
};

export const getBoard = async ({ projectId, userId }) => {
  const { project, role } = await loadProject(projectId, userId);
  await createDefaultColumns(project._id);
  const [columns, tasks] = await Promise.all([
    BoardColumn.find({ projectId }).sort({ order: 1 }),
    BoardTask.find({ projectId }).sort({ order: 1 }),
  ]);
  return { project, role, columns, tasks };
};

export const createTask = async ({ projectId, userId, ...fields }) => {
  const { project } = await loadProject(projectId, userId, "write");
  const column = await findColumn(project._id, fields.statusColumnId);
  ensureAssignable(project, fields.assigneeId);

  const order = await BoardTask.countDocuments({
    projectId,
    statusColumnId: column._id,
  });
  const task = new BoardTask({ ...fields, projectId, order });
  syncCompletion(task, column);
  await task.save();
  return task;
};

export const updateTask = async ({ taskId, userId, ...changes }) => {
  const task = await findTask(taskId);
  const { project } = await loadProject(task.projectId, userId, "write");
  if (changes.assigneeId !== undefined) ensureAssignable(project, changes.assigneeId);

  for (const field of ["title", "description", "priority", "tags", "dueDate", "assigneeId"]) {
    if (changes[field] !== undefined) task[field] = changes[field];
  }
  await task.save();
  return task;
};

/**
 * Move a task to `toIndex` in `toColumnId`, renumbering both columns so the
 * order stays dense. Moving into a done column counts as finishing the task.
 */
export const moveTask = async ({ taskId, userId, statusColumnId, order }) => {
  const task = await findTask(taskId);
  await loadProject(task.projectId, userId, "write");
  const toColumn = await findColumn(
    task.projectId,
    statusColumnId ?? task.statusColumnId.toString(),
  );

  const siblings = await BoardTask.find(
    {
      projectId: task.projectId,
      statusColumnId: { $in: [task.statusColumnId, toColumn._id] },
    },
    { statusColumnId: 1, order: 1 },
  );
  const updates = planMove({
    tasks: siblings.map((t) => ({
      id: t.id,
      statusColumnId: t.statusColumnId.toString(),
      order: t.order,
    })),
    taskId: task.id,
    toColumnId: toColumn.id,
    toIndex: order ?? Number.MAX_SAFE_INTEGER,
  });

  const finished = syncCompletion(task, toColumn);
  const ops = updates.map((update) => ({
    updateOne: {
      filter: { _id: update.id },
      update: {
        $set: {
          statusColumnId: update.statusColumnId,
          order: update.order,
          ...(update.id === task.id ? { completedAt: task.completedAt } : {}),
        },
      },
    },
  }));
  if (ops.length > 0) await BoardTask.bulkWrite(ops);

  if (finished) {
    await recordActivity(userId, ACTIVITY.taskCompleted, {
      taskId: task.id,
      projectId: task.projectId.toString(),
    });
  }
  return BoardTask.findById(task._id);
};

export const deleteTask = async ({ taskId, userId }) => {
  const task = await findTask(taskId);
  await loadProject(task.projectId, userId, "write");
  await task.deleteOne();
  await BoardTask.updateMany(
    {
      projectId: task.projectId,
      statusColumnId: task.statusColumnId,
      order: { $gt: task.order },
    },
    { $inc: { order: -1 } },
  );
};

export const createColumn = async ({ projectId, userId, name, isDone }) => {
  await loadProject(projectId, userId, "admin");
  const order = await BoardColumn.countDocuments({ projectId });
  return BoardColumn.create({ projectId, name, isDone, order });
};

export const updateColumn = async ({ projectId, columnId, userId, name, isDone, order }) => {
  await loadProject(projectId, userId, "admin");
  const column = await findColumn(projectId, columnId);
  if (name !== undefined) column.name = name;
  if (isDone !== undefined) column.isDone = isDone;
  await column.save();

  if (order !== undefined && order !== column.order) {
    const columns = await BoardColumn.find({ projectId }).sort({ order: 1 });
    const rest = columns.filter((c) => c.id !== column.id);
    rest.splice(Math.min(Math.max(order, 0), rest.length), 0, column);
    await BoardColumn.bulkWrite(
      rest.map((c, index) => ({
        updateOne: { filter: { _id: c._id }, update: { $set: { order: index } } },
      })),
    );
  }
  return BoardColumn.findById(column._id);
};

export const deleteColumn = async ({ projectId, columnId, userId }) => {
  await loadProject(projectId, userId, "admin");
  const column = await findColumn(projectId, columnId);
  if (await BoardTask.exists({ statusColumnId: column._id })) {
    throw fail(errors.board.columnNotEmpty);
  }
  await column.deleteOne();
  await BoardColumn.updateMany(
    { projectId, order: { $gt: column.order } },
    { $inc: { order: -1 } },
  );
};
