"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorizeRoles = void 0;
const permissionModel_1 = __importDefault(require("../models/permissionModel"));
const authorizeRoles = (...allowedRoles) => {
    return async (req, res, next) => {
        const user = req.user;
        if (!user)
            return res.status(401).json({ message: "Unauthorized" });
        // Admin has full access
        if (user.role === "admin")
            return next();
        // अगर user का role allowed नहीं है
        if (!allowedRoles.includes(user.role)) {
            // Check if permission already approved
            const permission = await permissionModel_1.default.findOne({
                userId: user.id,
                route: req.originalUrl
            });
            if (permission?.status === "approved") {
                return next(); // already approved
            }
            // अगर कोई existing request नहीं है, तो नई बनाएँ
            if (!permission) {
                await permissionModel_1.default.create({
                    userId: user.id,
                    route: req.originalUrl,
                    status: "pending"
                });
            }
            return res.status(403).json({
                message: "Access denied — permission request sent to admin."
            });
        }
        next();
    };
};
exports.authorizeRoles = authorizeRoles;
