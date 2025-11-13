import express from "express";
import { getInventory, deleteInventory } from "../controllers/protectedController";
import { authenticateUser } from "../middleware/authMiddleware";
import { authorizeRoles } from "../middleware/roleMiddleware";

const router = express.Router();

// सबको allowed route
router.get("/inventory", authenticateUser, authorizeRoles("admin", "manager", "staff"), getInventory);

// सिर्फ admin को allowed
router.delete("/inventory/delete/:id", authenticateUser, authorizeRoles("admin"), deleteInventory);

export default router;
