import { Router } from "express";
import { testerOrAdmin } from "../middleware/auth.js";
import {
  listTestCases,
  createTestCase,
  findTestCase,
  getTestCase,
  updateTestCase,
  deleteTestCase,
  listExecutions,
  recordExecution,
} from "../controllers/testCaseController.js";

const router = Router();
router.get("/", listTestCases);
router.post("/", testerOrAdmin, createTestCase);

router.use("/:id", findTestCase);
router.get("/:id", getTestCase);
router.patch("/:id", testerOrAdmin, updateTestCase);
router.delete("/:id", testerOrAdmin, deleteTestCase);
router.get("/:id/executions", listExecutions);
router.post("/:id/executions", testerOrAdmin, recordExecution);
export default router;
