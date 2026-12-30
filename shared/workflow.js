// Each key is the current status. Its values are the allowed next statuses.
// Assignment has a separate endpoint because it also needs a developer ID.
export const nextStatuses = {
  New: ["Open"],
  Open: ["Rejected", "Duplicate"],
  Assigned: ["In Progress"],
  "In Progress": ["Fixed"],
  Fixed: ["Retesting"],
  Retesting: ["Closed", "Reopened"],
  Closed: [],
  Reopened: [],
  Rejected: [],
  Duplicate: [],
};
export const bugStatuses = Object.keys(nextStatuses);
export const assignableStatuses = [
  "Open",
  "Assigned",
  "In Progress",
  "Reopened",
];

// React uses this for the dropdown. Express checks it again on every change.
export function canSetStatus(user, bug, status) {
  if (user.role === "Admin") return true;
  if (user.role === "Tester") return status !== "Fixed";
  return (
    user.role === "Developer" &&
    bug.assigned === user._id &&
    (status === "In Progress" || status === "Fixed")
  );
}
