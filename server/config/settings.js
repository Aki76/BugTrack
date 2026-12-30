import { randomUUID } from "node:crypto";

export const mongoUri = process.env.MONGO_URI;
export const jwtSecret = process.env.JWT_SECRET || randomUUID();
export const demoEnabled =
  !mongoUri &&
  process.env.NODE_ENV !== "production" &&
  (process.argv.includes("--demo") || process.env.DEMO === "1");
