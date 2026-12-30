import jwt from "jsonwebtoken";
import { jwtSecret } from "../config/settings.js";
import User from "../models/User.js";
import { check, requirePermission } from "../utils/validation.js";

export async function authenticate(req, res, next) {
  const authorization = req.get("Authorization") || "";
  check(authorization.startsWith("Bearer "), "Please sign in", 401);
  let token;
  try {
    token = jwt.verify(authorization.slice(7), jwtSecret);
  } catch {
    return res.status(401).json({ message: "Sign in again" });
  }
  // Fetch the current role and confirm that logout hasn't revoked this token.
  req.user = await User.findOne({
    _id: token.id,
    active: true,
    session: token.s,
  });
  check(req.user, "Sign in again", 401);
  next();
}

export function adminOnly(req, res, next) {
  requirePermission(req.user.role === "Admin");
  next();
}

export function testerOrAdmin(req, res, next) {
  requirePermission(["Tester", "Admin"].includes(req.user.role));
  next();
}
