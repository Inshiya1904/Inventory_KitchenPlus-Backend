import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { connectDB } from "./config/db";
import ocrRoutes from "./routes/ocrRoutes";
import inventoryRoutes from "./routes/inventoryRoutes";
import authRoutes from "./routes/authRoutes";
import permissionRoutes from "./routes/permissionRoutes";
import { authenticateUser } from "./middleware/authMiddleware";
import { authorizeRoles } from "./middleware/roleMiddleware";
import { initializeAdmin } from "./controllers/authController";
import protectedRoutes from "./routes/protectedRoutes";

if (process.env.NODE_ENV !== "test") {
  dotenv.config();
}


if (process.env.NODE_ENV !== "test") {
  connectDB();
}

const app = express();

app.use(cors());
app.use(express.json()); // ✅ allows JSON body parsing
app.use(express.urlencoded({ extended: true })); // ✅ allows form-data parsing

// ensure admin exists
// initializeAdmin();
//// initializeAdmin must NOT run in test mode

if (process.env.NODE_ENV !== "test") {
  initializeAdmin();
}

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/permissions", permissionRoutes);
app.use("/api/protected", protectedRoutes);

// Example protected route
app.delete(
  "/api/inventory/delete",
  authenticateUser,
  authorizeRoles("admin"),
  (req, res) => {
    res.json({ message: "Item deleted successfully!" });
  }
);

app.use("/uploads", express.static("uploads"));
app.use("/api/ocr", ocrRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/protected", protectedRoutes);

export default app;
