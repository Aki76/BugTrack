import mongoose from "mongoose";
import { projectStatuses } from "../../shared/constants.js";

const projectSchema = new mongoose.Schema(
  {
    _id: String,
    name: { type: String, required: true },
    description: { type: String, required: true },
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
    status: { type: String, enum: projectStatuses, default: "Active" },
    members: [{ type: String, ref: "User" }],
    user: { type: String, ref: "User", required: true },
  },
  { timestamps: true, versionKey: false },
);

export default mongoose.model("Project", projectSchema);
