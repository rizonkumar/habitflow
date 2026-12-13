import mongoose from "mongoose";
import { Project } from "../models/projectModel.js";
import { errors } from "../constants/errors.js";
import { fail } from "../errors/appError.js";

const WRITE_ROLES = new Set(["admin", "editor"]);

/** The caller's role in a project, or null when they are not a member. */
export const roleIn = (project, userId) => {
  const member = project.members.find((m) => m.userId.toString() === userId);
  if (member) return member.role;
  return project.ownerId.toString() === userId ? "admin" : null;
};

/**
 * Load a project the user can see. `need` raises the bar:
 *  - "read":  any member
 *  - "write": admins and editors
 *  - "admin": admins only
 *  - "owner": the project owner only
 */
export const loadProject = async (projectId, userId, need = "read") => {
  const project = mongoose.isValidObjectId(projectId) ? await Project.findById(projectId) : null;
  if (!project) throw fail(errors.project.notFound);

  const role = roleIn(project, userId);
  if (!role) throw fail(errors.project.forbidden);

  if (need === "write" && !WRITE_ROLES.has(role)) {
    throw fail(errors.project.readOnly);
  }
  if (need === "admin" && role !== "admin") {
    throw fail(errors.project.adminRequired);
  }
  if (need === "owner" && project.ownerId.toString() !== userId) {
    throw fail(errors.project.ownerOnly);
  }
  return { project, role };
};

/** Ids of every project the user belongs to. */
export const projectIdsFor = async (userId) => {
  const projects = await Project.find(
    { $or: [{ ownerId: userId }, { "members.userId": userId }] },
    { _id: 1 },
  );
  return projects.map((project) => project._id);
};
