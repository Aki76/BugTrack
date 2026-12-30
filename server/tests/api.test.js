import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server-core";
import app from "../app.js";
import { seedDemo } from "../seed.js";

let database, server, baseUrl;
let admin, tester, developer;

// A temporary database and a free port keep these tests independent of your app.
before(async () => {
  database = await MongoMemoryServer.create();
  await mongoose.connect(database.getUri("bugtrack_test"));
  await seedDemo();
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  baseUrl = "http://127.0.0.1:" + server.address().port + "/api";
  admin = await login("alex");
  tester = await login("maya");
  developer = await login("noah");
});

after(async () => {
  server?.close();
  await mongoose.disconnect();
  await database?.stop();
});

async function request(token, method, path, body, expectedStatus = 200) {
  const response = await fetch(baseUrl + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + token,
    },
    body: JSON.stringify(body),
  });
  const result = await response.json();
  assert.equal(
    response.status,
    expectedStatus,
    method + " " + path + " " + result.message,
  );
  return result;
}

async function login(name) {
  const response = await request("", "POST", "/auth/login", {
    email: name + "@demo.test",
    password: "BugTrackDemo",
  });
  return response.token;
}

const report = {
  project: "PRJ-001",
  title: "Cannot sign in",
  module: "Login",
  description: "An existing account fails to sign in",
  steps: "Submit valid credentials",
  expected: "Dashboard opens",
  actual: "Error message",
  environment: "Chrome",
  priority: "P1",
  severity: "High",
};

test("a new account cannot choose Admin or read another project's reports", async () => {
  await request("", "GET", "/bugs", undefined, 401);
  const account = {
    name: "New Tester",
    email: "new@demo.test",
    password: "password1",
    confirmPassword: "password1",
    role: "Admin",
  };
  const { token } = await request("", "POST", "/auth/register", account);
  const user = await request(token, "GET", "/auth/me");
  assert.equal(user.role, "Tester");
  assert.equal(user.password, undefined);
  assert.equal(user.session, undefined);
  await request("", "POST", "/auth/register", account, 409);
  assert.deepEqual(await request(token, "GET", "/bugs"), []);
  await request(token, "GET", "/bugs/BUG-001", undefined, 404);
  await request(token, "POST", "/bugs", report, 403);
  await request(token, "POST", "/auth/logout", {});
  await request(token, "GET", "/auth/me", undefined, 401);
});

test("an admin controls project membership and archival", async () => {
  await request(tester, "POST", "/projects", {}, 403);
  const project = await request(admin, "POST", "/projects", {
    name: "Private",
    description: "Team QA",
    startDate: "2026-01-01",
    endDate: "2026-06-01",
  });
  const path = "/projects/" + project._id;
  await request(tester, "GET", path, undefined, 404);
  await request(admin, "POST", path + "/members", { userId: "maya" });
  await request(tester, "GET", path);
  await request(
    tester,
    "POST",
    "/bugs",
    { ...report, project: project._id, assigned: "noah" },
    400,
  );
  await request(admin, "PATCH", path, { status: "Archived" });
  await request(
    tester,
    "POST",
    "/bugs",
    { ...report, project: project._id },
    403,
  );
  await request(admin, "DELETE", path + "/members/maya");
  await request(tester, "GET", path, undefined, 404);
});

test("the bug lifecycle enforces roles, order and history", async () => {
  const bug = await request(tester, "POST", "/bugs", {
    ...report,
    user: "alex",
    status: "Closed",
  });
  assert.equal(bug.status, "New");
  assert.equal(bug.user, "maya");
  const path = "/bugs/" + bug._id;
  await request(tester, "PATCH", path + "/status", { status: "Closed" }, 400);
  await request(tester, "PATCH", path + "/status", { status: "Open" });
  await request(
    developer,
    "PATCH",
    path + "/assign",
    { assigned: "noah" },
    403,
  );
  await request(tester, "PATCH", path + "/assign", { assigned: "noah" });
  await request(developer, "PATCH", path + "/status", {
    status: "In Progress",
  });
  await request(tester, "PATCH", path + "/status", { status: "Fixed" }, 403);
  await request(developer, "PATCH", path + "/status", { status: "Fixed" });
  await request(
    developer,
    "PATCH",
    path + "/status",
    { status: "Closed" },
    403,
  );
  await request(tester, "PATCH", path + "/status", { status: "Retesting" });
  const closed = await request(tester, "PATCH", path + "/status", {
    status: "Closed",
  });
  assert.equal(closed.status, "Closed");
  await request(developer, "POST", path + "/comments", { message: "Done" });
  const history = await request(admin, "GET", path + "/history");
  assert.equal(history.length, 8);
  assert.equal(
    (await request(tester, "GET", path + "/comments"))[0].message,
    "Done",
  );
  await request(tester, "DELETE", path, undefined, 403);
  await request(admin, "DELETE", path);
});

test("edits preserve screenshots and cannot bypass assignment rules", async () => {
  const screenshot = "data:image/png;base64,iVBORw0KGgo=";
  await request(tester, "POST", "/bugs", { ...report, title: " " }, 400);
  const bug = await request(tester, "POST", "/bugs", { ...report, screenshot });
  const path = "/bugs/" + bug._id;
  await request(developer, "PATCH", path, { title: "Change" }, 403);
  await request(tester, "PATCH", path, { assigned: "noah" }, 403);
  await request(tester, "PATCH", path, { priority: "P2" });
  assert.equal((await request(tester, "GET", path)).screenshot, screenshot);
  const bugs = await request(tester, "GET", "/bugs");
  assert.equal(bugs.find((item) => item._id === bug._id).screenshot, undefined);
});

test("test cases preserve each execution and reject cross-project links", async () => {
  const bug = await request(tester, "POST", "/bugs", report);
  const otherBug = await request(tester, "POST", "/bugs", {
    ...report,
    project: "PRJ-002",
  });
  const testCase = await request(tester, "POST", "/testcases", {
    project: report.project,
    module: "Login",
    scenario: "Valid login",
    steps: "Submit",
    expected: "Success",
  });
  const path = "/testcases/" + testCase._id;
  const result = { status: "Fail", actual: "Rejected", linkedBug: bug._id };
  await request(developer, "POST", path + "/executions", result, 403);
  await request(
    tester,
    "POST",
    path + "/executions",
    { ...result, linkedBug: otherBug._id },
    400,
  );
  await request(tester, "POST", path + "/executions", result);
  await request(tester, "POST", path + "/executions", {
    status: "Pass",
    actual: "Success",
  });
  const history = await request(developer, "GET", path + "/executions");
  assert.equal(history.length, 2);
  assert.equal((await request(tester, "GET", path)).status, "Pass");
  await request(developer, "DELETE", path, undefined, 403);
  await request(tester, "DELETE", path);
});

test("role changes invalidate old sessions and inactive users cannot log in", async () => {
  const token = await login("sam");
  await request(tester, "PATCH", "/users/sam/role", { role: "Admin" }, 403);
  await request(admin, "PATCH", "/users/sam/role", { role: "Developer" });
  await request(token, "GET", "/auth/me", undefined, 401);
  await request(admin, "PATCH", "/users/sam/status", { active: false });
  await request(
    "",
    "POST",
    "/auth/login",
    { email: "sam@demo.test", password: "BugTrackDemo" },
    401,
  );
});

test("changing Maya's access leaves Noah, Lina and the other accounts untouched", async () => {
  const noah = await login("noah");
  const lina = await login("lina");
  const before = await request(admin, "GET", "/users");
  const others = (users) =>
    users
      .filter((user) => user._id !== "maya")
      .sort((a, b) => a._id.localeCompare(b._id));

  await request(admin, "PATCH", "/users/alex/status", { active: false }, 403);
  for (const active of [false, true]) {
    const changed = await request(admin, "PATCH", "/users/maya/status", {
      active,
    });
    assert.equal(changed._id, "maya");
    assert.equal(changed.active, active);
    const after = await request(admin, "GET", "/users");
    assert.equal(after.find((user) => user._id === "maya").active, active);
    assert.deepEqual(others(after), others(before));
    // The other developers should remain signed in throughout both operations.
    assert.equal((await request(noah, "GET", "/auth/me"))._id, "noah");
    assert.equal((await request(lina, "GET", "/auth/me"))._id, "lina");
    if (!active) await request(tester, "GET", "/auth/me", undefined, 401);
  }
  await login("maya");
});
