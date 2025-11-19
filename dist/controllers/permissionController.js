"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.rejectPermission = exports.approvePermission = exports.getAllPermissionsByRoleAndStatus = exports.getAllPermissions = void 0;
const permissionModel_1 = __importDefault(require("../models/permissionModel"));
// सभी permission requests देखें (only admin) 
const getAllPermissions = async (req, res) => {
    const permissions = await permissionModel_1.default.find();
    res.json(permissions);
};
exports.getAllPermissions = getAllPermissions;
/**
 * ✅ Get all permission requests (Admin only)
 * Supports optional filtering by role or status.
 */
const getAllPermissionsByRoleAndStatus = async (req, res) => {
    try {
        const { role, status } = req.query;
        // Explicitly tell TS what populate() returns
        let permissions = await permissionModel_1.default.find()
            .populate("userId", "name email role")
            .lean();
        // Filter safely — TS now knows userId has `role`
        if (role) {
            permissions = permissions.filter(p => p.userId && p.userId.role === role);
        }
        if (status) {
            permissions = permissions.filter(p => p.status === status);
        }
        res.json({
            success: true,
            total: permissions.length,
            data: permissions,
        });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server Error", error: String(err) });
    }
};
exports.getAllPermissionsByRoleAndStatus = getAllPermissionsByRoleAndStatus;
/**
 * ✅ Approve a permission request
 */
const approvePermission = async (req, res) => {
    try {
        const { id } = req.params;
        const admin = req.user;
        const permission = await permissionModel_1.default.findById(id);
        if (!permission)
            return res.status(404).json({ success: false, message: "Request not found" });
        permission.status = "approved";
        permission.approvedBy = admin?.id;
        await permission.save();
        res.status(200).json({
            success: true,
            message: "Permission approved successfully",
            data: permission,
        });
    }
    catch (error) {
        console.error("❌ Error approving permission:", error);
        res.status(500).json({
            success: false,
            message: "Server error while approving permission",
        });
    }
};
exports.approvePermission = approvePermission;
/**
 * ✅ Reject a permission request
 */
const rejectPermission = async (req, res) => {
    try {
        const { id } = req.params;
        const permission = await permissionModel_1.default.findById(id);
        if (!permission)
            return res.status(404).json({ success: false, message: "Request not found" });
        permission.status = "rejected";
        await permission.save();
        res.status(200).json({
            success: true,
            message: "Permission rejected successfully",
            data: permission,
        });
    }
    catch (error) {
        console.error("❌ Error rejecting permission:", error);
        res.status(500).json({
            success: false,
            message: "Server error while rejecting permission",
        });
    }
};
exports.rejectPermission = rejectPermission;
