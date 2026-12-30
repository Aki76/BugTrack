import { randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { jwtSecret } from "../config/settings.js";
import { check, requiredText } from "../utils/validation.js";

function readCredentials(body) {
  const email = requiredText(body.email, "email").toLowerCase();
  check(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email), "Enter a valid email");
  const password = body.password;
  check(
    typeof password === "string" &&
      password.trim() &&
      password.length >= 8 &&
      Buffer.byteLength(password) <= 72,
    "Use at least 8 characters and at most 72 bytes",
  );
  return { email, password };
}

async function startSession(user, res) {
  if (!user.session) {
    user.session = randomUUID();
    await user.save();
  }
  const token = jwt.sign({ id: user.id, s: user.session }, jwtSecret, {
    expiresIn: "12h",
  });
  res.json({ token });
}

export async function register(req, res) {
  const { email, password } = readCredentials(req.body);
  const name = requiredText(req.body.name, "full name");
  check(
    name.length >= 3 && name.length <= 50,
    "Use a name of 3 to 50 characters",
  );
  check(password === req.body.confirmPassword, "Passwords must match");

  // Ignore any role sent by the browser. Only the configured owner can bootstrap an admin.
  let role = "Tester";
  if (
    email === process.env.ADMIN_EMAIL?.toLowerCase() &&
    process.env.ADMIN_INVITE
  ) {
    check(
      req.body.invite === process.env.ADMIN_INVITE,
      "Invalid admin invitation",
      403,
    );
    role = "Admin";
  }
  const user = await User.create({
    name,
    email,
    password: await bcrypt.hash(password, 12),
    role,
  });
  await startSession(user, res);
}

export async function login(req, res) {
  const { email, password } = readCredentials(req.body);
  const user = await User.findOne({ email, active: true }).select(
    "+password +session",
  );
  check(
    user && (await bcrypt.compare(password, user.password)),
    "Invalid credentials or inactive account",
    401,
  );
  await startSession(user, res);
}

export function currentUser(req, res) {
  res.json(req.user);
}

export async function logout(req, res) {
  await User.updateOne({ _id: req.user.id }, { $unset: { session: 1 } });
  res.json({});
}
