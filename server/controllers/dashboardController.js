import Bug from "../models/Bug.js";
import TestCase from "../models/TestCase.js";
import Activity from "../models/Activity.js";
import { calculateStats } from "../../shared/statistics.js";

export async function getStats(req, res) {
  const bugs = await Bug.find(req.projectFilter).select("status severity");
  const testCases = await TestCase.find(req.projectFilter).select("status");
  res.json(calculateStats(bugs, req.projects, testCases));
}

export async function recentActivity(req, res) {
  const activities = await Activity.find(req.projectFilter)
    .sort("-createdAt")
    .limit(25);
  res.json(activities);
}
