import { test } from "node:test";
import assert from "node:assert/strict";
import { canSetStatus, nextStatuses } from "../../shared/workflow.js";
import { calculateStats } from "../../shared/statistics.js";

test("only the assigned developer or an admin can mark work fixed", () => {
  const bug = { assigned: "noah", status: "In Progress" };
  assert.ok(nextStatuses[bug.status].includes("Fixed"));
  assert.equal(
    canSetStatus({ _id: "noah", role: "Developer" }, bug, "Fixed"),
    true,
  );
  assert.equal(
    canSetStatus({ _id: "lina", role: "Developer" }, bug, "Fixed"),
    false,
  );
  assert.equal(canSetStatus({ role: "Tester" }, bug, "Fixed"), false);
  assert.equal(canSetStatus({ role: "Admin" }, bug, "Fixed"), true);
});

test("a failed retest can reopen a bug and a closed bug has no next step", () => {
  assert.deepEqual(nextStatuses.Retesting, ["Closed", "Reopened"]);
  assert.deepEqual(nextStatuses.Closed, []);
});

test("dashboard counts open reports and uses every test in the denominator", () => {
  const bugs = [
    { status: "New" },
    { status: "Reopened" },
    { status: "Closed" },
  ];
  const tests = [
    { status: "Pass" },
    { status: "Fail" },
    { status: "Not Executed" },
  ];
  const stats = calculateStats(bugs, [], tests);
  assert.equal(stats.open, 2);
  assert.equal(stats.passRate, 33);
  assert.equal(calculateStats([], [], []).passRate, 0);
});
