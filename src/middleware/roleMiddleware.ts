import { Request, Response, NextFunction } from "express";
import Permission from "../models/permissionModel";

export const authorizeRoles = (...allowedRoles: string[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user;

    if (!user) return res.status(401).json({ message: "Unauthorized" });

    // Admin has full access
    if (user.role === "admin") return next();

    // अगर user का role allowed नहीं है
    if (!allowedRoles.includes(user.role)) {
      // Check if permission already approved
      const permission = await Permission.findOne({
        userId: user.id,
        route: req.originalUrl
      });

      if (permission?.status === "approved") {
        return next(); // already approved
      }

      // अगर कोई existing request नहीं है, तो नई बनाएँ
      if (!permission) {
        await Permission.create({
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
