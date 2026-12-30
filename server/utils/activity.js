import Activity from "../models/Activity.js";

export function logActivity(record, user, message) {
  return Activity.create({
    project: record.project || record.id,
    parent: record.id,
    user: user.id,
    message,
  });
}
