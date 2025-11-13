"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.rejectPermission = exports.approvePermission = exports.getAllPermissions = void 0;
const permissionModel_1 = __importDefault(require("../models/permissionModel"));
// सभी permission requests देखें (only admin)
const getAllPermissions = async (req, res) => {
    const permissions = await permissionModel_1.default.find().populate("userId", "email role");
    res.json(permissions);
};
exports.getAllPermissions = getAllPermissions;
// किसी permission को approve करें
const approvePermission = async (req, res) => {
    const { id } = req.params;
    const permission = await permissionModel_1.default.findById(id);
    if (!permission)
        return res.status(404).json({ message: "Request not found" });
    permission.status = "approved";
    permission.approvedBy = req.user.id;
    await permission.save();
    res.json({ message: "Permission approved", permission });
};
exports.approvePermission = approvePermission;
// किसी permission को reject करें
const rejectPermission = async (req, res) => {
    const { id } = req.params;
    const permission = await permissionModel_1.default.findById(id);
    if (!permission)
        return res.status(404).json({ message: "Request not found" });
    permission.status = "rejected";
    await permission.save();
    res.json({ message: "Permission rejected", permission });
};
exports.rejectPermission = rejectPermission;
