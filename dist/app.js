"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const dotenv_1 = __importDefault(require("dotenv"));
const cors_1 = __importDefault(require("cors"));
const db_1 = require("./config/db");
const ocrRoutes_1 = __importDefault(require("./routes/ocrRoutes"));
const inventoryRoutes_1 = __importDefault(require("./routes/inventoryRoutes"));
const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
const permissionRoutes_1 = __importDefault(require("./routes/permissionRoutes"));
const authMiddleware_1 = require("./middleware/authMiddleware");
const roleMiddleware_1 = require("./middleware/roleMiddleware");
const authController_1 = require("./controllers/authController");
const protectedRoutes_1 = __importDefault(require("./routes/protectedRoutes"));
dotenv_1.default.config();
(0, db_1.connectDB)();
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json()); // ✅ allows JSON body parsing
app.use(express_1.default.urlencoded({ extended: true })); // ✅ allows form-data parsing
// ensure admin exists
(0, authController_1.initializeAdmin)();
// Routes
app.use("/api/auth", authRoutes_1.default);
app.use("/api/permissions", permissionRoutes_1.default);
app.use("/api/protected", protectedRoutes_1.default);
// Example protected route
app.delete("/api/inventory/delete", authMiddleware_1.authenticateUser, (0, roleMiddleware_1.authorizeRoles)("admin"), (req, res) => {
    res.json({ message: "Item deleted successfully!" });
});
app.use("/uploads", express_1.default.static("uploads"));
app.use("/api/ocr", ocrRoutes_1.default);
app.use("/api/inventory", inventoryRoutes_1.default);
app.use("/api/protected", protectedRoutes_1.default);
exports.default = app;
