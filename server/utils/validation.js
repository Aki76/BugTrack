// Express 5 forwards errors from async controllers to our error middleware.
export function check(condition, message, status = 400) {
  if (!condition) {
    const error = new Error(message);
    error.status = status;
    throw error;
  }
}

export function requirePermission(allowed) {
  check(allowed, "Permission denied", 403);
}

export function requiredText(value, fieldName) {
  check(
    typeof value === "string" && value.trim() && value.length <= 10000,
    "Check " + fieldName,
  );
  return value.trim();
}

export function optionalText(value, fieldName) {
  if (value === undefined || value === "") return "";
  return requiredText(value, fieldName);
}
