"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const authController_1 = require("../controllers/authController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const roleMiddleware_1 = require("../middleware/roleMiddleware");
const router = express_1.default.Router();
router.post("/login", authController_1.login);
router.post("/forgot-password", authController_1.forgotPassword);
router.post("/reset-password/:token", authController_1.resetPassword);
// Only admin can create Manager/Staff
router.post("/create-user", authMiddleware_1.authenticateUser, (0, roleMiddleware_1.authorizeRoles)("admin"), authController_1.createUser);
router.get("/users", authMiddleware_1.authenticateUser, authController_1.getAllUsers);
exports.default = router;
