import express from "express";
import {
  getAllPermissions,
  approvePermission,
  rejectPermission,
  getAllPermissionsByRoleAndStatus,
} from "../controllers/permissionController";
import { authenticateUser } from "../middleware/authMiddleware";
import { authorizeRoles } from "../middleware/roleMiddleware";

const router = express.Router();

// 1️⃣ Get all permissions
router.get("/", authenticateUser, authorizeRoles("admin"), getAllPermissions);

// 2️⃣ Get permissions by role & status
router.get("/filter", authenticateUser, authorizeRoles("admin"), getAllPermissionsByRoleAndStatus);

// ✅ Approve/Reject specific permission (admin only)
router.put("/approve/:id", authenticateUser, authorizeRoles("admin"), approvePermission);
router.put("/reject/:id", authenticateUser, authorizeRoles("admin"), rejectPermission);

export default router;
