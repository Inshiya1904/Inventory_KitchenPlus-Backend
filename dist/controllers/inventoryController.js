"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.restoreItem = exports.softDeleteItem = exports.updateItem = exports.addItem = exports.getAllItems = void 0;
const InventoryItem_1 = __importDefault(require("../models/InventoryItem"));
/**
 * GET /api/inventory
 * supports query params: ?search=&page=&perPage=&status=
 */
const getAllItems = async (req, res) => {
    try {
        const { search = "", page = "1", perPage = "20", status } = req.query;
        const query = {};
        if (search) {
            query.name = { $regex: search, $options: "i" };
        }
        if (status)
            query.status = status;
        const p = parseInt(page, 10);
        const pp = parseInt(perPage, 10);
        const items = await InventoryItem_1.default.find(query)
            .skip((p - 1) * pp)
            .limit(pp)
            .sort({ createdAt: -1 });
        const total = await InventoryItem_1.default.countDocuments(query);
        res.json({ items, total });
    }
    catch (err) {
        res.status(500).json({ message: "Server error", error: String(err) });
    }
};
exports.getAllItems = getAllItems;
const addItem = async (req, res) => {
    try {
        const body = req.body;
        console.log(req.body);
        const item = await InventoryItem_1.default.create({
            name: body.name,
            qty: body.qty || 0,
            unit: body.unit,
            unitCost: body.unitCost || 0,
            totalCost: body.totalCost || 0,
            category: body.category,
            supplier: body.supplier
        });
        res.json(item);
    }
    catch (err) {
        res.status(500).json({ message: "Server error", error: String(err) });
    }
};
exports.addItem = addItem;
const updateItem = async (req, res) => {
    try {
        const id = req.params.id;
        const updated = await InventoryItem_1.default.findByIdAndUpdate(id, req.body, { new: true });
        if (!updated)
            return res.status(404).json({ message: "Item not found" });
        res.json(updated);
    }
    catch (err) {
        res.status(500).json({ message: "Server error", error: String(err) });
    }
};
exports.updateItem = updateItem;
const softDeleteItem = async (req, res) => {
    try {
        const id = req.params.id;
        const updated = await InventoryItem_1.default.findByIdAndUpdate(id, { status: "deleted" }, { new: true });
        if (!updated)
            return res.status(404).json({ message: "Item not found" });
        res.json({ message: "Item deleted (soft)", item: updated });
    }
    catch (err) {
        res.status(500).json({ message: "Server error", error: String(err) });
    }
};
exports.softDeleteItem = softDeleteItem;
const restoreItem = async (req, res) => {
    try {
        const id = req.params.id;
        const updated = await InventoryItem_1.default.findByIdAndUpdate(id, { status: "active" }, { new: true });
        if (!updated)
            return res.status(404).json({ message: "Item not found" });
        res.json({ message: "Item restored", item: updated });
    }
    catch (err) {
        res.status(500).json({ message: "Server error", error: String(err) });
    }
};
exports.restoreItem = restoreItem;
