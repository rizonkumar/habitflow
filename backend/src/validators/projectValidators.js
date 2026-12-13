import { z } from "zod";
import { email, objectId, params, requiredText, text } from "./common.js";
import { PROJECT_ROLES, PROJECT_TYPES } from "../constants/enums.js";

const projectId = { projectId: objectId };
const projectKey = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9]{2,5}$/, "Use 2 to 5 letters or digits");

export const projectParamSchema = params(projectId);

export const createProjectSchema = z.object({
  body: z.object({
    name: requiredText(80),
    description: text(1000).optional(),
    type: z.enum(PROJECT_TYPES).optional(),
    key: projectKey.optional(),
  }),
});

export const updateProjectSchema = params(projectId).extend({
  body: z.object({
    name: requiredText(80).optional(),
    description: text(1000).optional(),
    type: z.enum(PROJECT_TYPES).optional(),
    key: projectKey.optional(),
  }),
});

export const listProjectsSchema = z.object({
  query: z.object({ type: z.enum(PROJECT_TYPES).optional() }),
});

const memberParams = { ...projectId, memberId: objectId };

export const addMemberSchema = params(projectId).extend({
  body: z.object({ email, role: z.enum(PROJECT_ROLES).default("viewer") }),
});

export const updateRoleSchema = params(memberParams).extend({
  body: z.object({ role: z.enum(PROJECT_ROLES) }),
});

export const removeMemberSchema = params(memberParams);
