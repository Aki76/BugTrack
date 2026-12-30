import { Router } from "express";
import {
  listUsers,
  changeRole,
  changeStatus,
} from "../controllers/userController.js";
import { adminOnly } from "../middleware/auth.js";

const router = Router();
router.get("/", listUsers);
router.patch("/:id/role", adminOnly, changeRole);
router.patch("/:id/status", adminOnly, changeStatus);
export default router;
