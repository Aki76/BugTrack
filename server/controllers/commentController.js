import Comment from "../models/Comment.js";
import Activity from "../models/Activity.js";
import { requiredText } from "../utils/validation.js";
import { logActivity } from "../utils/activity.js";

export async function listComments(req, res) {
  res.json(await Comment.find({ parent: req.bug.id }).sort("-createdAt"));
}

export async function addComment(req, res) {
  const comment = await Comment.create({
    parent: req.bug.id,
    project: req.bug.project,
    user: req.user.id,
    message: requiredText(req.body.message, "comment"),
  });
  await logActivity(req.bug, req.user, "Added a comment");
  res.json(comment);
}

export async function bugHistory(req, res) {
  res.json(await Activity.find({ parent: req.bug.id }).sort("-createdAt"));
}
