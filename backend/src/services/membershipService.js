import { User } from "../models/userModel.js";
import { fail } from "../errors/appError.js";
import { errors } from "../constants/errors.js";
import { loadProject } from "./accessService.js";

const toMember = (member, user) => ({
  userId: member.userId.toString(),
  role: member.role,
  name: user?.name ?? "Former member",
  email: user?.email ?? "",
  avatarUrl: user?.avatarUrl ?? "",
});

const adminCount = (project) => project.members.filter((member) => member.role === "admin").length;

const findMember = (project, memberId) => {
  const member = project.members.find((m) => m.userId.toString() === memberId);
  if (!member) throw fail(errors.project.memberNotFound);
  return member;
};

export const listMembers = async ({ projectId, actorId }) => {
  const { project, role } = await loadProject(projectId, actorId);
  const users = await User.find(
    { _id: { $in: project.members.map((m) => m.userId) } },
    { name: 1, email: 1, avatarUrl: 1 },
  );
  const byId = new Map(users.map((user) => [user.id, user]));
  return {
    role,
    members: project.members.map((member) => toMember(member, byId.get(member.userId.toString()))),
  };
};

export const addMember = async ({ projectId, email, role, actorId }) => {
  const { project } = await loadProject(projectId, actorId, "admin");
  const user = await User.findOne({ email });
  if (!user) throw fail(errors.project.userNotFound);
  if (project.members.some((m) => m.userId.toString() === user.id)) {
    throw fail(errors.project.alreadyMember);
  }
  project.members.push({ userId: user._id, role });
  await project.save();
  return toMember({ userId: user._id, role }, user);
};

export const updateMemberRole = async ({ projectId, memberId, role, actorId }) => {
  const { project } = await loadProject(projectId, actorId, "admin");
  const member = findMember(project, memberId);
  if (member.role === "admin" && role !== "admin" && adminCount(project) <= 1) {
    throw fail(errors.project.lastAdmin);
  }
  member.role = role;
  await project.save();
  const user = await User.findById(memberId);
  return toMember(member, user);
};

export const removeMember = async ({ projectId, memberId, actorId }) => {
  const { project } = await loadProject(projectId, actorId, "admin");
  const member = findMember(project, memberId);
  if (member.role === "admin" && adminCount(project) <= 1) {
    throw fail(errors.project.lastAdmin);
  }
  project.members = project.members.filter((m) => m.userId.toString() !== memberId);
  await project.save();
};
