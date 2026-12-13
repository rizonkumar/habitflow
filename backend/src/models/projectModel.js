import mongoose from "mongoose";
import { PROJECT_ROLES, PROJECT_TYPES } from "../constants/enums.js";

const { ObjectId } = mongoose.Schema.Types;

const memberSchema = new mongoose.Schema(
  {
    userId: { type: ObjectId, ref: "User", required: true },
    role: { type: String, enum: PROJECT_ROLES, default: "viewer" },
  },
  { _id: false },
);

const projectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, default: "", maxlength: 1000 },
    /** Short uppercase prefix for task ids, e.g. "WEB" → WEB-12. */
    key: { type: String, trim: true, uppercase: true, maxlength: 5 },
    ownerId: { type: ObjectId, ref: "User", required: true },
    members: { type: [memberSchema], default: [] },
    type: { type: String, enum: PROJECT_TYPES, default: "mixed" },
  },
  { timestamps: true },
);

projectSchema.index({ "members.userId": 1 });

export const Project = mongoose.model("Project", projectSchema);
