import mongoose from "mongoose";

const { ObjectId } = mongoose.Schema.Types;

/** A finished focus block, optionally tied to the todo it was spent on. */
const focusSessionSchema = new mongoose.Schema(
  {
    userId: { type: ObjectId, ref: "User", required: true },
    todoId: { type: ObjectId, ref: "Todo", default: null },
    label: { type: String, default: "", trim: true, maxlength: 120 },
    startedAt: { type: Date, required: true },
    endedAt: { type: Date, required: true },
    plannedMinutes: { type: Number, min: 1, max: 240, required: true },
    focusedMinutes: { type: Number, min: 0, max: 240, required: true },
    completed: { type: Boolean, default: true },
  },
  { timestamps: true },
);

focusSessionSchema.index({ userId: 1, startedAt: -1 });

export const FocusSession = mongoose.model("FocusSession", focusSessionSchema);
