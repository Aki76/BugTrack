import mongoose from "mongoose";
import { randomUUID } from "node:crypto";
import { testResults } from "../../shared/constants.js";

// A new execution keeps the previous run available for review.
const executionSchema = new mongoose.Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    project: { type: String, ref: "Project", required: true },
    parent: { type: String, ref: "TestCase", required: true },
    user: { type: String, ref: "User", required: true },
    status: { type: String, enum: testResults, required: true },
    actual: { type: String, required: true },
    linkedBug: { type: String, ref: "Bug", default: "" },
  },
  { timestamps: true, versionKey: false },
);

export default mongoose.model("Execution", executionSchema);
