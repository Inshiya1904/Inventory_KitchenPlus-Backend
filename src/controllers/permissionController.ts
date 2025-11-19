import { Request, Response } from "express";
import Permission from "../models/permissionModel";
import { IUser } from "../models/userModel"; // ✅ Add this line



// सभी permission requests देखें (only admin) 
export const getAllPermissions = async (req: Request, res: Response) => { 
  const permissions = await Permission.find() 
  res.json(permissions); 
};

/**
 * ✅ Get all permission requests (Admin only)
 * Supports optional filtering by role or status.
 */


export const getAllPermissionsByRoleAndStatus = async (req: Request, res: Response) => {
  try {
    const { role, status } = req.query;

    // Explicitly tell TS what populate() returns
    let permissions = await Permission.find()
      .populate<{ userId: IUser }>("userId", "name email role")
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
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server Error", error: String(err) });
  }
};

/**
 * ✅ Approve a permission request
 */
export const approvePermission = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const admin = (req as any).user;

    const permission = await Permission.findById(id);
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
  } catch (error) {
    console.error("❌ Error approving permission:", error);
    res.status(500).json({
      success: false,
      message: "Server error while approving permission",
    });
  }
};

/**
 * ✅ Reject a permission request
 */
export const rejectPermission = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const permission = await Permission.findById(id);
    if (!permission)
      return res.status(404).json({ success: false, message: "Request not found" });

    permission.status = "rejected";
    await permission.save();

    res.status(200).json({
      success: true,
      message: "Permission rejected successfully",
      data: permission,
    });
  } catch (error) {
    console.error("❌ Error rejecting permission:", error);
    res.status(500).json({
      success: false,
      message: "Server error while rejecting permission",
    });
  }
};
