"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const protectedController_1 = require("../controllers/protectedController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const roleMiddleware_1 = require("../middleware/roleMiddleware");
const router = express_1.default.Router();
// सबको allowed route
router.get("/inventory", authMiddleware_1.authenticateUser, (0, roleMiddleware_1.authorizeRoles)("admin", "manager", "staff"), protectedController_1.getInventory);
// सिर्फ admin को allowed
router.delete("/inventory/delete/:id", authMiddleware_1.authenticateUser, (0, roleMiddleware_1.authorizeRoles)("admin"), protectedController_1.deleteInventory);
exports.default = router;
