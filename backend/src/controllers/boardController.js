import {
  createColumn,
  createTask,
  deleteColumn,
  deleteTask,
  getBoard,
  moveTask,
  updateColumn,
  updateTask,
} from "../services/boardService.js";
import { serializeColumn, serializeProject, serializeTask } from "../serializers/index.js";

export const getBoardController = async (req, res) => {
  const board = await getBoard({ projectId: req.valid.params.projectId, userId: req.userId });
  res.json({
    project: serializeProject(board.project),
    role: board.role,
    columns: board.columns.map(serializeColumn),
    tasks: board.tasks.map(serializeTask),
  });
};

export const createTaskController = async (req, res) => {
  const task = await createTask({
    ...req.valid.body,
    projectId: req.valid.params.projectId,
    userId: req.userId,
  });
  res.status(201).json({ task: serializeTask(task) });
};

export const updateTaskController = async (req, res) => {
  const task = await updateTask({
    ...req.valid.body,
    taskId: req.valid.params.taskId,
    userId: req.userId,
  });
  res.json({ task: serializeTask(task) });
};

export const moveTaskController = async (req, res) => {
  const task = await moveTask({
    ...req.valid.body,
    taskId: req.valid.params.taskId,
    userId: req.userId,
  });
  res.json({ task: serializeTask(task) });
};

export const deleteTaskController = async (req, res) => {
  await deleteTask({ taskId: req.valid.params.taskId, userId: req.userId });
  res.status(204).end();
};

export const createColumnController = async (req, res) => {
  const column = await createColumn({
    ...req.valid.body,
    projectId: req.valid.params.projectId,
    userId: req.userId,
  });
  res.status(201).json({ column: serializeColumn(column) });
};

export const updateColumnController = async (req, res) => {
  const column = await updateColumn({
    ...req.valid.body,
    ...req.valid.params,
    userId: req.userId,
  });
  res.json({ column: serializeColumn(column) });
};

export const deleteColumnController = async (req, res) => {
  await deleteColumn({ ...req.valid.params, userId: req.userId });
  res.status(204).end();
};
