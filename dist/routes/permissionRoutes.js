"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const permissionController_1 = require("../controllers/permissionController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const roleMiddleware_1 = require("../middleware/roleMiddleware");
const router = express_1.default.Router();
// 1️⃣ Get all permissions
router.get("/", authMiddleware_1.authenticateUser, (0, roleMiddleware_1.authorizeRoles)("admin"), permissionController_1.getAllPermissions);
// 2️⃣ Get permissions by role & status
router.get("/filter", authMiddleware_1.authenticateUser, (0, roleMiddleware_1.authorizeRoles)("admin"), permissionController_1.getAllPermissionsByRoleAndStatus);
// ✅ Approve/Reject specific permission (admin only)
router.put("/approve/:id", authMiddleware_1.authenticateUser, (0, roleMiddleware_1.authorizeRoles)("admin"), permissionController_1.approvePermission);
router.put("/reject/:id", authMiddleware_1.authenticateUser, (0, roleMiddleware_1.authorizeRoles)("admin"), permissionController_1.rejectPermission);
exports.default = router;
