import mongoose from "mongoose";

const counterSchema = new mongoose.Schema({ _id: String, n: Number });
const Counter = mongoose.model("Counter", counterSchema);

// Atomic increment gives simultaneous reports different IDs, even after deletions.
export async function nextId(prefix) {
  const counter = await Counter.findByIdAndUpdate(
    prefix,
    { $inc: { n: 1 } },
    { upsert: true, returnDocument: "after" },
  );
  return prefix + "-" + String(counter.n).padStart(3, "0");
}
