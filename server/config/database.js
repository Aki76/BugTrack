import mongoose from "mongoose";
import { mkdirSync } from "node:fs";
import { mongoUri } from "./settings.js";

export async function connectDatabase() {
  if (mongoUri) {
    if (!process.env.JWT_SECRET)
      throw new Error("Set JWT_SECRET for your database");
    await mongoose.connect(mongoUri);
    return;
  }
  if (process.env.NODE_ENV === "production")
    throw new Error("Set MONGO_URI in production");

  // The local demo starts a real MongoDB process and keeps its files on disk.
  mkdirSync(".data", { recursive: true });
  const { MongoMemoryServer } = await import("mongodb-memory-server-core");
  const database = await MongoMemoryServer.create({
    instance: { dbPath: process.cwd() + "/.data", storageEngine: "wiredTiger" },
  });
  await mongoose.connect(database.getUri("bugtrack"));
}
