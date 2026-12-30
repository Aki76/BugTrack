import bcrypt from "bcryptjs";
import User from "./models/User.js";
import Project from "./models/Project.js";
import Bug from "./models/Bug.js";
import Activity from "./models/Activity.js";
import TestCase from "./models/TestCase.js";
import { nextId } from "./models/Counter.js";
import { priorities } from "../shared/constants.js";

// Only used for the optional local demo and isolated API tests.
export async function seedDemo() {
  const demoPassword = await bcrypt.hash("BugTrackDemo", 10);
  const members = ["alex", "maya", "noah", "lina", "sam"];
  for (const [i, name] of [
    "Alex Morgan",
    "Maya Chen",
    "Noah Williams",
    "Lina Patel",
    "Sam Rivera",
  ].entries())
    await User.create({
      _id: members[i],
      name,
      email: members[i] + "@demo.test",
      password: demoPassword,
      active: true,
      role: ["Admin", "Tester", "Developer", "Developer", "Tester"][i],
    });
  const date = (n) => new Date(Date.now() - n * 86400000);
  const ids = [];
  for (const name of [
    "Storefront",
    "Mobile App",
    "Payments API",
    "Admin Portal",
  ]) {
    const _id = await nextId("PRJ");
    ids.push(_id);
    await Project.create({
      _id,
      name,
      members,
      user: "alex",
      description: name + " release verification",
      status: "Active",
      startDate: "2026-01-01",
      endDate: "2027-12-31",
    });
  }
  const titles = [
    "Checkout freezes after applying coupon",
    "Login fails with valid credentials",
    "Duplicate payment on retry",
    "Export button missing on reports",
    "Product images load slowly",
    "Push notification opens wrong screen",
    "Refund response missing transaction ID",
    "Search results reset on pagination",
    "Cart count incorrect after removal",
    "Profile photo upload fails",
    "Expired token returns server error",
    "Team filter ignores selection",
  ];
  const sampleSeverities = [
    "Critical",
    "High",
    "High",
    "Medium",
    "Medium",
    "Medium",
    "Medium",
    "Low",
    "Low",
    "Low",
  ];
  const sampleStatuses = [
    "Open",
    "In Progress",
    "Fixed",
    "Closed",
    "Closed",
    "Reopened",
    "Assigned",
    "In Progress",
    "Retesting",
    "Closed",
    "Open",
    "Fixed",
  ];
  let i = 0;
  for (const [day, count] of [
    6, 9, 5, 12, 8, 14, 10, 7, 11, 15, 9, 13, 8, 5,
  ].entries()) {
    for (let j = 0; j < count; j++) {
      const _id = await nextId("BUG"),
        k = titles.length - 1 - (i % titles.length),
        project = ids[k % 4],
        user = i % 2 ? "maya" : "sam",
        createdAt = date(13 - day + (count - j) / 100);
      const row = await Bug.create({
        _id,
        project,
        user,
        createdAt,
        title:
          titles[k] + (i < 120 ? " · Build " + (1 + Math.floor(i / 12)) : ""),
        description:
          "Regression found during release checks for " +
          titles[k].toLowerCase() +
          ".",
        module: ["Shopping", "Account", "Transactions", "Reports"][k % 4],
        steps: "Open the affected module and repeat the reported action twice.",
        expected: "Action completes successfully once.",
        actual: titles[k],
        environment: "Chrome · macOS",
        severity: sampleSeverities[i % sampleSeverities.length],
        priority: priorities[i % 4],
        assigned: i % 3 ? "noah" : "lina",
        status: sampleStatuses[i % sampleStatuses.length],
      });
      await Activity.create({
        _id,
        parent: _id,
        user,
        project,
        createdAt,
        message: "Reported " + row.title,
      });
      i++;
    }
  }
  for (let j = 0; j < 24; j++)
    await TestCase.create({
      _id: await nextId("TC"),
      project: ids[j % 4],
      user: "maya",
      scenario:
        "Verify " +
        ["cart updates", "account login", "payment retry", "report export"][
          j % 4
        ] +
        " · " +
        ["Chrome", "Safari", "Firefox", "Edge", "Android", "iOS"][
          Math.floor(j / 4)
        ],
      module: "Regression",
      steps: "Run the primary flow with a registered account.",
      expected: "Operation succeeds",
      status: j < 20 ? "Pass" : "Not Executed",
    });
}
