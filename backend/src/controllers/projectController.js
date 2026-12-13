import {
  createProject,
  deleteProject,
  getProject,
  listProjects,
  updateProject,
} from "../services/projectService.js";
import {
  addMember,
  listMembers,
  removeMember,
  updateMemberRole,
} from "../services/membershipService.js";
import { serializeProject } from "../serializers/index.js";

export const listProjectsController = async (req, res) => {
  const rows = await listProjects(req.userId, req.valid.query);
  res.json({
    projects: rows.map(({ project, taskCount, doneCount }) =>
      serializeProject(project, { taskCount, doneCount }),
    ),
  });
};

export const getProjectController = async (req, res) => {
  const { project, role } = await getProject({
    projectId: req.valid.params.projectId,
    userId: req.userId,
  });
  res.json({ project: serializeProject(project), role });
};

export const createProjectController = async (req, res) => {
  const project = await createProject({ ...req.valid.body, userId: req.userId });
  res.status(201).json({ project: serializeProject(project) });
};

export const updateProjectController = async (req, res) => {
  const project = await updateProject({
    ...req.valid.body,
    projectId: req.valid.params.projectId,
    userId: req.userId,
  });
  res.json({ project: serializeProject(project) });
};

export const deleteProjectController = async (req, res) => {
  await deleteProject({ projectId: req.valid.params.projectId, userId: req.userId });
  res.status(204).end();
};

export const listMembersController = async (req, res) => {
  res.json(await listMembers({ projectId: req.valid.params.projectId, actorId: req.userId }));
};

export const addMemberController = async (req, res) => {
  const member = await addMember({
    ...req.valid.body,
    projectId: req.valid.params.projectId,
    actorId: req.userId,
  });
  res.status(201).json({ member });
};

export const updateMemberRoleController = async (req, res) => {
  const member = await updateMemberRole({
    ...req.valid.params,
    role: req.valid.body.role,
    actorId: req.userId,
  });
  res.json({ member });
};

export const removeMemberController = async (req, res) => {
  await removeMember({ ...req.valid.params, actorId: req.userId });
  res.status(204).end();
};
