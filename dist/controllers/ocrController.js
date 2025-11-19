"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.reprocessDraft = exports.uploadDraftToInventory = exports.saveDraft = exports.getAllDraft = exports.getDraft = exports.uploadInvoice = void 0;
const DraftInvoice_1 = __importDefault(require("../models/DraftInvoice"));
const ocrService_1 = require("../services/ocrService");
const InventoryItem_1 = __importDefault(require("../models/InventoryItem"));
/**
 * POST /api/ocr/upload
 * multipart form-data with file field "file"
 */
const uploadInvoice = async (req, res) => {
    try {
        const file = req.file;
        if (!file)
            return res.status(400).json({ message: "No file uploaded" });
        // 1) Create a draft with pending status
        const draft = await DraftInvoice_1.default.create({
            imageUrl: file.path,
            fileName: file.originalname,
            status: "pending"
        });
        // 2) Run OCR synchronously here (could be moved to worker)
        try {
            const text = await (0, ocrService_1.runOCR)(file.path);
            const { parsedItems, subTotal } = (0, ocrService_1.parseOCRText)(text);
            draft.parsedItems = parsedItems.map(p => ({
                name: p.name,
                qty: p.qty,
                unit: p.unit,
                unitCost: p.unitCost,
                cost: p.cost
            }));
            draft.subTotal = subTotal;
            draft.status = "processed";
            await draft.save();
        }
        catch (ocrErr) {
            draft.status = "failed";
            draft.errorMessage = ocrErr?.message || String(ocrErr);
            await draft.save();
            return res.status(500).json({ message: "OCR failed", error: draft.errorMessage, draft });
        }
        return res.json({ message: "OCR processed", draft });
    }
    catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error", error: String(err) });
    }
};
exports.uploadInvoice = uploadInvoice;
/**
 * GET /api/ocr/drafts/:id
 */
const getDraft = async (req, res) => {
    try {
        const draft = await DraftInvoice_1.default.findById(req.params.id);
        if (!draft)
            return res.status(404).json({ message: "Draft not found" });
        res.json(draft);
    }
    catch (err) {
        res.status(500).json({ message: "Server error", error: String(err) });
    }
};
exports.getDraft = getDraft;
/**
 * GET /api/ocr/drafts/:id
 */
const getAllDraft = async (req, res) => {
    try {
        const draft = await DraftInvoice_1.default.find();
        if (!draft)
            return res.status(404).json({ message: "Draft not found" });
        res.json(draft);
    }
    catch (err) {
        res.status(500).json({ message: "Server error", error: String(err) });
    }
};
exports.getAllDraft = getAllDraft;
/**
 * POST /api/ocr/drafts/:id/save-draft
 * mark as reviewed (keeps in drafts collection)
 */
const saveDraft = async (req, res) => {
    try {
        const draft = await DraftInvoice_1.default.findById(req.params.id);
        if (!draft)
            return res.status(404).json({ message: "Draft not found" });
        const updates = req.body?.parsedItems;
        console.log("Received body:", req.body);
        if (!Array.isArray(updates)) {
            return res.status(400).json({ message: "Invalid request: parsedItems missing" });
        }
        draft.parsedItems = updates;
        draft.subTotal = updates.reduce((s, it) => s + (+it.cost || 0), 0);
        draft.status = "reviewed";
        await draft.save();
        res.json({ message: "Draft saved", draft });
    }
    catch (err) {
        res.status(500).json({ message: "Server error", error: String(err) });
    }
};
exports.saveDraft = saveDraft;
/**
 * POST /api/ocr/drafts/:id/upload
 * Upload draft -> create InventoryItem docs and optionally delete draft
 */
const uploadDraftToInventory = async (req, res) => {
    try {
        const draft = await DraftInvoice_1.default.findById(req.params.id);
        if (!draft)
            return res.status(404).json({ message: "Draft not found" });
        // take parsedItems from draft (or client-sent body)
        const items = (req.body.parsedItems && Array.isArray(req.body.parsedItems))
            ? req.body.parsedItems
            : draft.parsedItems;
        if (!items || items.length === 0) {
            return res.status(400).json({ message: "No items to upload" });
        }
        const created = await InventoryItem_1.default.insertMany(items.map((it) => ({
            name: it.name || "Unnamed",
            qty: it.qty || 1,
            unit: it.unit,
            unitCost: it.unitCost || 0,
            totalCost: it.cost || ((it.unitCost || 0) * (it.qty || 1)),
            status: "active"
        })));
        // Optionally remove or keep draft; we'll keep but mark uploaded
        draft.status = "reviewed";
        await draft.save();
        res.json({ message: "Uploaded to inventory", createdCount: created.length, createdIds: created.map(c => c._id) });
    }
    catch (err) {
        res.status(500).json({ message: "Server error", error: String(err) });
    }
};
exports.uploadDraftToInventory = uploadDraftToInventory;
/**
 * POST /api/ocr/drafts/:id/reprocess
 * re-run OCR on the same image (for re-upload or fix)
 */
const reprocessDraft = async (req, res) => {
    try {
        const draft = await DraftInvoice_1.default.findById(req.params.id);
        if (!draft)
            return res.status(404).json({ message: "Draft not found" });
        if (!draft.imageUrl)
            return res.status(400).json({ message: "No image to process" });
        try {
            const text = await (0, ocrService_1.runOCR)(draft.imageUrl);
            const { parsedItems, subTotal } = (0, ocrService_1.parseOCRText)(text);
            draft.parsedItems = parsedItems;
            draft.subTotal = subTotal;
            draft.status = "processed";
            await draft.save();
            res.json({ message: "Reprocessed", draft });
        }
        catch (ocrErr) {
            draft.status = "failed";
            draft.errorMessage = ocrErr?.message || String(ocrErr);
            await draft.save();
            res.status(500).json({ message: "OCR reprocess failed", error: draft.errorMessage });
        }
    }
    catch (err) {
        res.status(500).json({ message: "Server error", error: String(err) });
    }
};
exports.reprocessDraft = reprocessDraft;
