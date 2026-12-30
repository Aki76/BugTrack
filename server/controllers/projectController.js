import Project from "../models/Project.js";
import User from "../models/User.js";
import { nextId } from "../models/Counter.js";
import { logActivity } from "../utils/activity.js";
import { requiredText, check } from "../utils/validation.js";
import { projectStatuses } from "../../shared/constants.js";

async function readProject(input) {
  const name = requiredText(input.name, "project name");
  const description = requiredText(input.description, "description");
  const startDate = requiredText(input.startDate, "start date");
  const endDate = requiredText(input.endDate, "end date");
  const { status = "Active", members = [] } = input;
  check(
    Date.parse(endDate) >= Date.parse(startDate),
    "Check start and end dates",
  );
  check(projectStatuses.includes(status), "Invalid project status");
  check(
    Array.isArray(members) && members.every((id) => typeof id === "string"),
    "Invalid members",
  );
  const memberCount = await User.countDocuments({ _id: { $in: members } });
  check(memberCount === members.length, "Choose valid, distinct members");
  return { name, description, startDate, endDate, status, members };
}

export function listProjects(req, res) {
  res.json(req.projects);
}

export function findProject(req, res, next) {
  req.project = req.projects.find((project) => project.id === req.params.id);
  check(req.project, "Project unavailable", 404);
  next();
}

export function getProject(req, res) {
  res.json(req.project);
}

export async function createProject(req, res) {
  const fields = await readProject(req.body);
  const project = await Project.create({
    ...fields,
    _id: await nextId("PRJ"),
    user: req.user.id,
  });
  await logActivity(project, req.user, "Created " + project.id);
  res.json(project);
}

export async function updateProject(req, res) {
  const project = req.project;
  const fields = await readProject({ ...project.toObject(), ...req.body });
  project.set(fields);
  await project.save();
  await logActivity(project, req.user, "Updated details");
  res.json(project);
}

export async function addMember(req, res) {
  const userId = requiredText(req.body.userId, "member");
  check(await User.exists({ _id: userId }), "Unknown member");
  req.project.members.addToSet(userId);
  await req.project.save();
  await logActivity(req.project, req.user, "Added member");
  res.json(req.project);
}

export async function removeMember(req, res) {
  req.project.members.pull(req.params.userId);
  await req.project.save();
  await logActivity(req.project, req.user, "Removed member");
  res.json(req.project);
}
