import express from "express";
import {
  getAllItems,
  addItem,
  updateItem,
  softDeleteItem,
  restoreItem
} from "../controllers/inventoryController";

const router = express.Router();

router.get("/", getAllItems);
router.post("/", addItem);
router.put("/:id", updateItem);
router.delete("/:id", softDeleteItem);
router.post("/restore/:id", restoreItem);

export default router;
