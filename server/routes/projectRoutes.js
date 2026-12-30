import { Router } from "express";
import {
  listProjects,
  createProject,
  getProject,
  updateProject,
  addMember,
  removeMember,
  findProject,
} from "../controllers/projectController.js";
import { adminOnly } from "../middleware/auth.js";

const router = Router();
router.get("/", listProjects);
router.post("/", adminOnly, createProject);

router.use("/:id", findProject);
router.get("/:id", getProject);
router.patch("/:id", adminOnly, updateProject);
router.post("/:id/members", adminOnly, addMember);
router.delete("/:id/members/:userId", adminOnly, removeMember);
export default router;
