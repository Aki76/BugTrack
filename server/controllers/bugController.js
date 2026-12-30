import Bug from "../models/Bug.js";
import User from "../models/User.js";
import { nextId } from "../models/Counter.js";
import { logActivity } from "../utils/activity.js";
import { readBugFields } from "../utils/bugFields.js";
import { requireActiveProject } from "../middleware/projects.js";
import { check, requirePermission, requiredText } from "../utils/validation.js";
import {
  assignableStatuses,
  canSetStatus,
  nextStatuses,
} from "../../shared/workflow.js";

export async function listBugs(req, res) {
  // Screenshots are loaded only on the detail page.
  const bugs = await Bug.find(req.projectFilter)
    .select("-screenshot")
    .sort("-createdAt");
  res.json(bugs);
}

export async function findBug(req, res, next) {
  req.bug = await Bug.findOne({ _id: req.params.id, ...req.projectFilter });
  check(req.bug, "Bug unavailable", 404);
  next();
}

export function getBug(req, res) {
  res.json(req.bug);
}

async function findDeveloper(req, projectId) {
  const developerId = requiredText(req.body.assigned, "developer");
  const project = req.projects.find((project) => project.id === projectId);
  check(
    project.members.includes(developerId),
    "Select a member of this project",
  );
  const developer = await User.findOne({
    _id: developerId,
    active: true,
    role: "Developer",
  });
  check(developer, "Select an active developer");
  return developer;
}

export async function createBug(req, res) {
  const project = requiredText(req.body.project, "project");
  requireActiveProject(req, project);
  const fields = readBugFields(req.body);

  let developer;
  if (req.body.assigned) {
    requirePermission(req.user.role !== "Developer");
    developer = await findDeveloper(req, project);
  }

  // The server owns the ID, reporter and initial status.
  const bug = await Bug.create({
    ...fields,
    _id: await nextId("BUG"),
    project,
    user: req.user.id,
    assigned: developer?.id || "",
    status: developer ? "Assigned" : "New",
  });
  let message = "Created " + bug.id;
  if (developer) message += " · Assigned to " + developer.name;
  await logActivity(bug, req.user, message);
  res.json(bug);
}

export async function updateBug(req, res) {
  const bug = req.bug;
  requirePermission(req.user.role === "Admin" || req.user.id === bug.user);
  requireActiveProject(req, bug.project);
  const input = { ...bug.toObject(), ...req.body };
  requirePermission(
    input.project === bug.project && input.assigned === bug.assigned,
  );

  const fields = readBugFields(input);
  let message = "Updated details";
  if (bug.priority !== fields.priority) {
    message = "Priority " + bug.priority + " → " + fields.priority;
  }
  bug.set(fields);
  await bug.save();
  await logActivity(bug, req.user, message);
  res.json(bug);
}

export async function assignBug(req, res) {
  const bug = req.bug;
  check(
    assignableStatuses.includes(bug.status),
    "Open the bug before assigning it",
  );
  const developer = await findDeveloper(req, bug.project);
  bug.assigned = developer.id;
  bug.status = "Assigned";
  await bug.save();
  await logActivity(bug, req.user, "Assigned to " + developer.name);
  res.json(bug);
}

export async function changeBugStatus(req, res) {
  const bug = req.bug;
  const previous = bug.status;
  const requested = req.body.status;
  // Check who may perform the action, then whether it is valid at this stage.
  requirePermission(canSetStatus(req.user, bug, requested));
  check(
    nextStatuses[previous].includes(requested),
    "Invalid status transition",
  );
  bug.status = requested;
  await bug.save();
  await logActivity(bug, req.user, previous + " → " + requested);
  res.json(bug);
}

export async function deleteBug(req, res) {
  await req.bug.deleteOne();
  await logActivity(req.bug, req.user, "Deleted " + req.bug.id);
  res.json({});
}
