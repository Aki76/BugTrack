import mongoose from "mongoose";
import { priorities, severityLevels } from "../../shared/constants.js";
import { bugStatuses } from "../../shared/workflow.js";

const bugSchema = new mongoose.Schema(
  {
    _id: String,
    project: { type: String, ref: "Project", required: true },
    user: { type: String, ref: "User", required: true }, // Original reporter
    assigned: { type: String, ref: "User", default: "" },
    title: { type: String, required: true },
    description: { type: String, required: true },
    module: { type: String, required: true },
    steps: { type: String, required: true },
    expected: { type: String, required: true },
    actual: { type: String, required: true },
    environment: { type: String, required: true },
    screenshot: { type: String, default: "" },
    severity: { type: String, enum: severityLevels, required: true },
    priority: { type: String, enum: priorities, required: true },
    status: { type: String, enum: bugStatuses, default: "New" },
  },
  { timestamps: true, versionKey: false },
);

export default mongoose.model("Bug", bugSchema);
