import mongoose from "mongoose";
import { PRIORITIES, TODO_STATUSES } from "../constants/enums.js";
import { RECURRENCE_FREQUENCIES } from "../domain/recurrence.js";

const { ObjectId } = mongoose.Schema.Types;

const recurrenceSchema = new mongoose.Schema(
  {
    frequency: { type: String, enum: RECURRENCE_FREQUENCIES, required: true },
    interval: { type: Number, min: 1, max: 365, default: 1 },
  },
  { _id: false },
);

const todoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: "", maxlength: 5000 },
    projectId: { type: ObjectId, ref: "Project", default: null },
    ownerId: { type: ObjectId, ref: "User", required: true },
    status: { type: String, enum: TODO_STATUSES, default: "todo" },
    dueDate: { type: Date, default: null },
    priority: { type: String, enum: PRIORITIES, default: "medium" },
    tags: { type: [String], default: [] },
    completedAt: { type: Date, default: null },
    recurrence: { type: recurrenceSchema, default: null },
    /** The todo this one was created from when a recurring todo was completed. */
    recurredFromId: { type: ObjectId, ref: "Todo", default: null },
  },
  { timestamps: true },
);

todoSchema.index({ ownerId: 1, status: 1, dueDate: 1 });
todoSchema.index({ projectId: 1 });

export const Todo = mongoose.model("Todo", todoSchema);
