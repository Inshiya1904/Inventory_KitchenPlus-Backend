"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteInventory = exports.getInventory = void 0;
const getInventory = (req, res) => {
    res.json({ message: "Inventory list fetched successfully" });
};
exports.getInventory = getInventory;
const deleteInventory = (req, res) => {
    res.json({ message: "Inventory item deleted (admin-only access)" });
};
exports.deleteInventory = deleteInventory;
