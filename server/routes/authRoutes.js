import { Router } from "express";
import {
  login,
  register,
  currentUser,
  logout,
} from "../controllers/authController.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();
router.post("/register", register);
router.post("/login", login);
router.get("/me", authenticate, currentUser);
router.post("/logout", authenticate, logout);
export default router;
