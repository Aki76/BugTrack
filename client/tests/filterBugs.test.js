import { test } from "node:test";
import assert from "node:assert/strict";
import { filterBugs } from "../src/utils/filterBugs.js";

const bugs = [
  {
    _id: "BUG-002",
    title: "Login error",
    module: "Accounts",
    severity: "Low",
    createdAt: "2026-04-02T10:00:00Z",
  },
  {
    _id: "BUG-001",
    title: "Checkout fails",
    module: "Payments",
    severity: "Critical",
    createdAt: "2026-04-01T12:00:00Z",
  },
];

test("search matches a module and respects the date range", () => {
  const matches = filterBugs(bugs, {
    query: "PAYMENTS",
    from: "2026-04-01",
    to: "2026-04-01",
  });
  assert.deepEqual(matches, [bugs[1]]);
  assert.deepEqual(filterBugs(bugs, { query: "login", to: "2026-04-01" }), []);
});

test("severity sorting puts critical bugs first without reordering the dashboard", () => {
  const sorted = filterBugs(bugs, { query: "", sort: "Severity" });
  assert.equal(sorted[0]._id, "BUG-001");
  assert.equal(bugs[0]._id, "BUG-002");
});
