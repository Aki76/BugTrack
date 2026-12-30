import User from "../models/User.js";
import { roles } from "../../shared/constants.js";
import { check, requirePermission } from "../utils/validation.js";

export async function listUsers(req, res) {
  if (req.user.role === "Admin") return res.json(await User.find());
  const ids = [req.user.id];
  for (const project of req.projects) {
    ids.push(project.user, ...project.members);
  }
  res.json(await User.find({ _id: { $in: ids } }).select("name role active"));
}

async function updateAccount(req, changes) {
  requirePermission(req.params.id !== req.user.id);
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { $set: changes, $unset: { session: 1 } },
    { returnDocument: "after" },
  );
  check(user, "User unavailable", 404);
  return user;
}

export async function changeRole(req, res) {
  const { role } = req.body;
  check(roles.includes(role), "Choose a valid role");
  res.json(await updateAccount(req, { role }));
}

export async function changeStatus(req, res) {
  const { active } = req.body;
  check(typeof active === "boolean", "Choose an account status");
  res.json(await updateAccount(req, { active }));
}
