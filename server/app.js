import express from "express";
import { demoEnabled } from "./config/settings.js";
import { authenticate } from "./middleware/auth.js";
import { loadProjects } from "./middleware/projects.js";
import { handleError } from "./middleware/errors.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import bugRoutes from "./routes/bugRoutes.js";
import testCaseRoutes from "./routes/testCaseRoutes.js";
import { getStats, recentActivity } from "./controllers/dashboardController.js";

const app = express();
app.use(express.json({ limit: "3mb" }));
app.use("/api", (req, res, next) => {
  req.body ??= {};
  next();
});
app.get("/api/demo", (req, res) => res.json({ demo: demoEnabled }));
app.use("/api/auth", authRoutes);

// Every route below this point requires a signed-in user.
app.use("/api", authenticate, loadProjects);
app.use("/api/users", userRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/bugs", bugRoutes);
app.use("/api/testcases", testCaseRoutes);
app.get("/api/dashboard/stats", getStats);
app.get("/api/activities", recentActivity);
app.use("/api", (req, res) =>
  res.status(404).json({ message: "Unknown endpoint" }),
);

// Express serves the Vite build and lets React Router handle browser links.
app.use(express.static("dist"));
app.get("/{*path}", (req, res) =>
  res.sendFile(process.cwd() + "/dist/index.html"),
);
app.use(handleError);
export default app;
