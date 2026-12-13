import { Project } from "../models/projectModel.js";
import { BoardColumn, BoardTask } from "../models/boardModel.js";
import { Todo } from "../models/todoModel.js";
import { loadProject } from "./accessService.js";
import { createDefaultColumns } from "./boardService.js";

/** "Website relaunch" → "WR", "Payments" → "PAY". */
export const deriveProjectKey = (name) => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const key =
    words.length > 1 ? words.map((word) => word[0]).join("") : (words[0] ?? "").slice(0, 3);
  return (
    key
      .replace(/[^a-z0-9]/gi, "")
      .toUpperCase()
      .slice(0, 4) || "HF"
  );
};

export const createProject = async ({ name, description, type, key, userId }) => {
  const project = await Project.create({
    name,
    description,
    type,
    key: key || deriveProjectKey(name),
    ownerId: userId,
    members: [{ userId, role: "admin" }],
  });
  await createDefaultColumns(project.id);
  return project;
};

/** Projects the user belongs to, with task counts for the list view. */
export const listProjects = async (userId, { type } = {}) => {
  const criteria = { $or: [{ ownerId: userId }, { "members.userId": userId }] };
  if (type) criteria.type = type;
  const projects = await Project.find(criteria).sort({ updatedAt: -1 });

  const ids = projects.map((project) => project._id);
  const counts = await BoardTask.aggregate([
    { $match: { projectId: { $in: ids } } },
    {
      $group: {
        _id: { projectId: "$projectId", done: { $ne: ["$completedAt", null] } },
        count: { $sum: 1 },
      },
    },
  ]);

  const stats = new Map();
  for (const row of counts) {
    const id = row._id.projectId.toString();
    const entry = stats.get(id) ?? { total: 0, done: 0 };
    entry.total += row.count;
    if (row._id.done) entry.done += row.count;
    stats.set(id, entry);
  }
  return projects.map((project) => ({
    project,
    taskCount: stats.get(project.id)?.total ?? 0,
    doneCount: stats.get(project.id)?.done ?? 0,
  }));
};

export const getProject = async ({ projectId, userId }) => {
  const { project, role } = await loadProject(projectId, userId);
  return { project, role };
};

export const updateProject = async ({ projectId, userId, ...changes }) => {
  const { project } = await loadProject(projectId, userId, "admin");
  for (const field of ["name", "description", "type", "key"]) {
    if (changes[field] !== undefined) project[field] = changes[field];
  }
  await project.save();
  return project;
};

/**
 * Delete a project with its board. Todos filed under it are kept and moved
 * back to the owner's inbox: they belong to people, not to the project.
 */
export const deleteProject = async ({ projectId, userId }) => {
  const { project } = await loadProject(projectId, userId, "owner");
  await Promise.all([
    BoardTask.deleteMany({ projectId: project._id }),
    BoardColumn.deleteMany({ projectId: project._id }),
    Todo.updateMany({ projectId: project._id }, { $set: { projectId: null } }),
  ]);
  await project.deleteOne();
};
