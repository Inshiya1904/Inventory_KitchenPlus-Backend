import { Request, Response } from "express";
import InventoryItem from "../models/InventoryItem";

/**
 * GET /api/inventory
 * supports query params: ?search=&page=&perPage=&status=
 */
export const getAllItems = async (req: Request, res: Response) => {
  try {
    const { search = "", page = "1", perPage = "20", status } = req.query as any;
    const query: any = {};
    if (search) {
      query.name = { $regex: search, $options: "i" };
    }
    if (status) query.status = status;
    const p = parseInt(page, 10);
    const pp = parseInt(perPage, 10);
    const items = await InventoryItem.find(query)
      .skip((p - 1) * pp)
      .limit(pp)
      .sort({ createdAt: -1 });
    const total = await InventoryItem.countDocuments(query);
    res.json({ items, total });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: String(err) });
  }
};

export const addItem = async (req: Request, res: Response) => {
  try {
    const body = req.body;
    console.log(req.body)

    const item = await InventoryItem.create({
      name: body.name,
      qty: body.qty || 0,
      unit: body.unit,
      unitCost: body.unitCost || 0,
      totalCost: body.totalCost || 0,
      category: body.category,
      supplier: body.supplier
    });
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: String(err) });
  }
};

export const updateItem = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    const updated = await InventoryItem.findByIdAndUpdate(id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: "Item not found" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: String(err) });
  }
};

export const softDeleteItem = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    const updated = await InventoryItem.findByIdAndUpdate(id, { status: "deleted" }, { new: true });
    if (!updated) return res.status(404).json({ message: "Item not found" });
    res.json({ message: "Item deleted (soft)", item: updated });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: String(err) });
  }
};

export const restoreItem = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    const updated = await InventoryItem.findByIdAndUpdate(id, { status: "active" }, { new: true });
    if (!updated) return res.status(404).json({ message: "Item not found" });
    res.json({ message: "Item restored", item: updated });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: String(err) });
  }
};
