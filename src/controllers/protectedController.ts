import { Request, Response } from "express";
import InventoryItem from "../models/InventoryItem";

// export const getInventory = (req: Request, res: Response) => {
//   res.json({ message: "Inventory list fetched successfully" });
// };

export const getInventory = async (req: Request, res: Response) => {
  try {
    // सारे inventory items fetch करो
    const items = await InventoryItem.find().sort({ createdAt: -1 });

    res.json({
      message: "Inventory list fetched successfully",
      totalItems: items.length,
      items, // पूरा inventory data भेज रहे हैं
    });
  } catch (err) {
    res.status(500).json({
      message: "Server error while fetching inventory",
      error: String(err),
    });
  }
};

export const deleteInventory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Item find करके soft delete करना
    const deletedItem = await InventoryItem.findByIdAndUpdate(
      id,
      { status: "deleted" },
      { new: true }
    );

    if (!deletedItem) {
      return res.status(404).json({ message: "Inventory item not found" });
    }

    res.json({
      message: "Inventory item deleted successfully (admin-only access)",
      item: deletedItem,
    });
  } catch (err) {
    res.status(500).json({
      message: "Server error while deleting inventory item",
      error: String(err),
    });
  }
};
