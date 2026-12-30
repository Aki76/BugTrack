import mongoose from "mongoose";
import { randomUUID } from "node:crypto";

const commentSchema = new mongoose.Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    parent: { type: String, ref: "Bug", required: true },
    project: { type: String, ref: "Project", required: true },
    user: { type: String, ref: "User", required: true },
    message: { type: String, required: true },
  },
  { timestamps: true, versionKey: false },
);

export default mongoose.model("Comment", commentSchema);
