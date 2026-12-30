import mongoose from "mongoose";
import { randomUUID } from "node:crypto";

const activitySchema = new mongoose.Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    parent: { type: String, required: true }, // A project, bug or test case ID
    project: { type: String, ref: "Project", required: true },
    user: { type: String, ref: "User", required: true },
    message: { type: String, required: true },
  },
  { timestamps: true, versionKey: false },
);

export default mongoose.model("Activity", activitySchema);
