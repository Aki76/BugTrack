import mongoose from "mongoose";
import { testResults } from "../../shared/constants.js";

const testCaseSchema = new mongoose.Schema(
  {
    _id: String,
    project: { type: String, ref: "Project", required: true },
    user: { type: String, ref: "User", required: true },
    module: { type: String, required: true },
    scenario: { type: String, required: true },
    preconditions: String,
    steps: { type: String, required: true },
    data: String,
    expected: { type: String, required: true },
    status: { type: String, enum: testResults, default: "Not Executed" },
  },
  { timestamps: true, versionKey: false },
);

export default mongoose.model("TestCase", testCaseSchema, "testcases");
