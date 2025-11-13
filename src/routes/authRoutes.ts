import express from "express";
import {
  login,
  createUser,
  forgotPassword,
  resetPassword,
  getAllUsers
} from "../controllers/authController";
import { authenticateUser } from "../middleware/authMiddleware";
import { authorizeRoles } from "../middleware/roleMiddleware";

const router = express.Router();

router.post("/login", login);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);

// Only admin can create Manager/Staff
router.post(
  "/create-user",
  authenticateUser,
  authorizeRoles("admin"),
  createUser
);
router.get("/users",authenticateUser, getAllUsers);


export default router;
