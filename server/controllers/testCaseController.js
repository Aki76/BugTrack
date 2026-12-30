import TestCase from "../models/TestCase.js";
import Execution from "../models/Execution.js";
import Bug from "../models/Bug.js";
import { nextId } from "../models/Counter.js";
import { testResults } from "../../shared/constants.js";
import {
  check,
  requirePermission,
  requiredText,
  optionalText,
} from "../utils/validation.js";
import { logActivity } from "../utils/activity.js";
import { requireActiveProject } from "../middleware/projects.js";

function readTestFields(input) {
  return {
    module: requiredText(input.module, "module"),
    scenario: requiredText(input.scenario, "scenario"),
    preconditions: optionalText(input.preconditions, "preconditions"),
    steps: requiredText(input.steps, "steps"),
    data: optionalText(input.data, "test data"),
    expected: requiredText(input.expected, "expected result"),
  };
}

export async function listTestCases(req, res) {
  res.json(await TestCase.find(req.projectFilter).sort("-createdAt"));
}

export async function findTestCase(req, res, next) {
  req.testCase = await TestCase.findOne({
    _id: req.params.id,
    ...req.projectFilter,
  });
  check(req.testCase, "Test case unavailable", 404);
  next();
}

export function getTestCase(req, res) {
  res.json(req.testCase);
}

export async function createTestCase(req, res) {
  const project = requiredText(req.body.project, "project");
  requireActiveProject(req, project);
  const fields = readTestFields(req.body);
  const testCase = await TestCase.create({
    ...fields,
    _id: await nextId("TC"),
    project,
    user: req.user.id,
  });
  await logActivity(testCase, req.user, "Created " + testCase.id);
  res.json(testCase);
}

export async function updateTestCase(req, res) {
  const testCase = req.testCase;
  requireActiveProject(req, testCase.project);
  const input = { ...testCase.toObject(), ...req.body };
  requirePermission(input.project === testCase.project);
  testCase.set(readTestFields(input));
  await testCase.save();
  await logActivity(testCase, req.user, "Updated details");
  res.json(testCase);
}

export async function deleteTestCase(req, res) {
  await req.testCase.deleteOne();
  await logActivity(req.testCase, req.user, "Deleted " + req.testCase.id);
  res.json({});
}

export async function listExecutions(req, res) {
  res.json(
    await Execution.find({ parent: req.testCase.id }).sort("-createdAt"),
  );
}

export async function recordExecution(req, res) {
  const testCase = req.testCase;
  const { status } = req.body;
  check(testResults.includes(status), "Select a result");
  const linkedBug = optionalText(req.body.linkedBug, "linked bug");
  if (linkedBug) {
    const sameProject = await Bug.exists({
      _id: linkedBug,
      project: testCase.project,
    });
    check(sameProject, "The linked bug must belong to the same project");
  }

  // Preserve every run, then update the summary shown in lists and charts.
  const execution = await Execution.create({
    parent: testCase.id,
    project: testCase.project,
    user: req.user.id,
    actual: requiredText(req.body.actual, "actual result"),
    status,
    linkedBug,
  });
  testCase.status = status;
  await testCase.save();
  await logActivity(testCase, req.user, "Executed · " + status);
  res.json(execution);
}
