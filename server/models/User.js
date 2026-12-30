import mongoose from "mongoose";
import { randomUUID } from "node:crypto";
import { roles } from "../../shared/constants.js";

const userSchema = new mongoose.Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 50,
    },
    email: { type: String, required: true, unique: true, lowercase: true },
    // Exclude credentials from ordinary queries, including GET /auth/me.
    password: { type: String, required: true, select: false },
    session: { type: String, select: false },
    role: { type: String, enum: roles, default: "Tester" },
    active: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false },
);

export default mongoose.model("User", userSchema);
