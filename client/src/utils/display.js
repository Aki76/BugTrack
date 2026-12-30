export function userName(users, id) {
  if (!id) return "Unassigned";
  return users.find((user) => user._id === id)?.name || "Former member";
}

export function projectName(projects, id) {
  return projects.find((project) => project._id === id)?.name || id;
}

export function projectDevelopers(users, project) {
  return users.filter(
    (user) =>
      user.role === "Developer" &&
      user.active &&
      project?.members.includes(user._id),
  );
}

export function shortDate(value) {
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function timestamp(value) {
  return new Date(value).toLocaleString();
}
