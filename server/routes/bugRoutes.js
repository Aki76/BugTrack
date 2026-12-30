import { Router } from "express";
import { adminOnly, testerOrAdmin } from "../middleware/auth.js";
import {
  listBugs,
  createBug,
  findBug,
  getBug,
  updateBug,
  assignBug,
  changeBugStatus,
  deleteBug,
} from "../controllers/bugController.js";
import {
  listComments,
  addComment,
  bugHistory,
} from "../controllers/commentController.js";

const router = Router();
router.get("/", listBugs);
router.post("/", createBug);

// All routes below need a bug that belongs to an accessible project.
router.use("/:id", findBug);
router.get("/:id", getBug);
router.patch("/:id", updateBug);
router.delete("/:id", adminOnly, deleteBug);
router.patch("/:id/assign", testerOrAdmin, assignBug);
router.patch("/:id/status", changeBugStatus);
router.get("/:id/comments", listComments);
router.post("/:id/comments", addComment);
router.get("/:id/history", bugHistory);
export default router;
