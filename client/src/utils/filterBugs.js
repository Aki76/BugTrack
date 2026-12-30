import { severityLevels } from "../../../shared/constants.js";

export function filterBugs(bugs, filters) {
  const query = filters.query.trim().toLowerCase();
  const matches = bugs.filter((bug) => {
    const text = [bug._id, bug.title, bug.module].join(" ").toLowerCase();
    if (!text.includes(query)) return false;
    for (const field of [
      "project",
      "severity",
      "priority",
      "status",
      "assigned",
      "user",
    ]) {
      if (filters[field] && filters[field] !== bug[field]) return false;
    }
    const date = bug.createdAt.slice(0, 10);
    if (filters.from && date < filters.from) return false;
    if (filters.to && date > filters.to) return false;
    return true;
  });

  // The API already sends newest first. Only sort the filtered copy.
  if (filters.sort === "Oldest") matches.reverse();
  if (filters.sort === "Priority")
    matches.sort((a, b) => a.priority.localeCompare(b.priority));
  if (filters.sort === "Severity") {
    matches.sort(
      (a, b) =>
        severityLevels.indexOf(a.severity) - severityLevels.indexOf(b.severity),
    );
  }
  return matches;
}
