"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteInventory = exports.getInventory = void 0;
const InventoryItem_1 = __importDefault(require("../models/InventoryItem"));
// export const getInventory = (req: Request, res: Response) => {
//   res.json({ message: "Inventory list fetched successfully" });
// };
const getInventory = async (req, res) => {
    try {
        // सारे inventory items fetch करो
        const items = await InventoryItem_1.default.find().sort({ createdAt: -1 });
        res.json({
            message: "Inventory list fetched successfully",
            totalItems: items.length,
            items, // पूरा inventory data भेज रहे हैं
        });
    }
    catch (err) {
        res.status(500).json({
            message: "Server error while fetching inventory",
            error: String(err),
        });
    }
};
exports.getInventory = getInventory;
const deleteInventory = async (req, res) => {
    try {
        const { id } = req.params;
        // Item find करके soft delete करना
        const deletedItem = await InventoryItem_1.default.findByIdAndUpdate(id, { status: "deleted" }, { new: true });
        if (!deletedItem) {
            return res.status(404).json({ message: "Inventory item not found" });
        }
        res.json({
            message: "Inventory item deleted successfully (admin-only access)",
            item: deletedItem,
        });
    }
    catch (err) {
        res.status(500).json({
            message: "Server error while deleting inventory item",
            error: String(err),
        });
    }
};
exports.deleteInventory = deleteInventory;
