import mongoose from "mongoose";
import { PRIORITIES } from "../constants/enums.js";

const { ObjectId } = mongoose.Schema.Types;

const boardColumnSchema = new mongoose.Schema(
  {
    projectId: { type: ObjectId, ref: "Project", required: true },
    name: { type: String, required: true, trim: true, maxlength: 40 },
    order: { type: Number, default: 0 },
    isDone: { type: Boolean, default: false },
  },
  { timestamps: true },
);

boardColumnSchema.index({ projectId: 1, order: 1 });

const boardTaskSchema = new mongoose.Schema(
  {
    projectId: { type: ObjectId, ref: "Project", required: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: "", maxlength: 5000 },
    statusColumnId: { type: ObjectId, ref: "BoardColumn", required: true },
    assigneeId: { type: ObjectId, ref: "User", default: null },
    priority: { type: String, enum: PRIORITIES, default: "medium" },
    tags: { type: [String], default: [] },
    dueDate: { type: Date, default: null },
    order: { type: Number, default: 0 },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

boardTaskSchema.index({ projectId: 1, statusColumnId: 1, order: 1 });
boardTaskSchema.index({ assigneeId: 1, dueDate: 1 });

export const BoardColumn = mongoose.model("BoardColumn", boardColumnSchema);
export const BoardTask = mongoose.model("BoardTask", boardTaskSchema);
