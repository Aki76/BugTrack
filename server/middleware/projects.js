import Project from "../models/Project.js";
import { requirePermission } from "../utils/validation.js";

// Use this filter for both list and detail queries. Knowing a bug ID alone
// must never grant access to another team's project.
export async function loadProjects(req, res, next) {
  const filter = req.user.role === "Admin" ? {} : { members: req.user.id };
  req.projects = await Project.find(filter).sort("-createdAt");
  const projectIds = req.projects.map((project) => project.id);
  req.projectFilter = { project: { $in: projectIds } };
  next();
}

export function requireActiveProject(req, projectId) {
  const project = req.projects.find((project) => project.id === projectId);
  requirePermission(project?.status === "Active");
}
