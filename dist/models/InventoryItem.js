"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importStar(require("mongoose"));
const InventoryItemSchema = new mongoose_1.Schema({
    name: { type: String, required: true },
    qty: { type: Number, required: true, default: 0 },
    unit: String,
    unitCost: Number,
    totalCost: Number,
    category: String,
    supplier: String,
    expiryDate: Date,
    batchId: String,
    status: { type: String, default: "active" }
}, { timestamps: true });
// ✅ Auto calculate totalCost before saving/updating
InventoryItemSchema.pre("save", function (next) {
    this.totalCost = (this.qty || 0) * (this.unitCost || 0);
    next();
});
// ✅ For update operations also (findOneAndUpdate, findByIdAndUpdate)
InventoryItemSchema.pre("findOneAndUpdate", function (next) {
    const update = this.getUpdate();
    if (update.qty !== undefined || update.unitCost !== undefined) {
        // पुराने या नए दोनों में से लेके calculate करो
        const qty = update.qty !== undefined ? update.qty : this.get("qty");
        const unitCost = update.unitCost !== undefined ? update.unitCost : this.get("unitCost");
        update.totalCost = qty * unitCost;
        this.setUpdate(update);
    }
    next();
});
exports.default = mongoose_1.default.model("InventoryItem", InventoryItemSchema);
