import { check, requiredText } from "./validation.js";
import { severityLevels, priorities } from "../../shared/constants.js";

// These are the ONLY fields that the Edit bug form can change.
// Project, reporter, assignment and status have separate rules.
export function readBugFields(input) {
  check(severityLevels.includes(input.severity), "Select a severity");
  check(priorities.includes(input.priority), "Select a priority");
  const screenshot = input.screenshot ?? "";
  const imagePattern = /^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/;
  if (screenshot !== "") {
    check(
      typeof screenshot === "string" &&
        imagePattern.test(screenshot) &&
        Buffer.byteLength(screenshot.split(",")[1], "base64") <= 2000000,
      "Choose a PNG, JPEG or WebP up to 2 MB",
    );
  }
  return {
    title: requiredText(input.title, "title"),
    description: requiredText(input.description, "description"),
    module: requiredText(input.module, "module"),
    steps: requiredText(input.steps, "steps"),
    expected: requiredText(input.expected, "expected result"),
    actual: requiredText(input.actual, "actual result"),
    environment: requiredText(input.environment, "environment"),
    severity: input.severity,
    priority: input.priority,
    screenshot,
  };
}
