import mongoose, { Document, Schema } from "mongoose";

export interface IInventoryItem extends Document {
  name: string;
  qty: number;
  unit?: string;
  unitCost?: number;
  totalCost?: number;
  category?: string;
  supplier?: string;
  expiryDate?: Date;
  batchId?: string;
  status: "active" | "deleted" | "draft";
  createdAt: Date;
  updatedAt: Date;
}

const InventoryItemSchema = new Schema<IInventoryItem>(
  {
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
  },
  { timestamps: true }
);
// ✅ Auto calculate totalCost before saving/updating
InventoryItemSchema.pre("save", function (next) {
  this.totalCost = (this.qty || 0) * (this.unitCost || 0);
  next();
});

// ✅ For update operations also (findOneAndUpdate, findByIdAndUpdate)
InventoryItemSchema.pre("findOneAndUpdate", function (next) {
  const update: any = this.getUpdate();

  if (update.qty !== undefined || update.unitCost !== undefined) {
    // पुराने या नए दोनों में से लेके calculate करो
    const qty = update.qty !== undefined ? update.qty : this.get("qty");
    const unitCost =
      update.unitCost !== undefined ? update.unitCost : this.get("unitCost");

    update.totalCost = qty * unitCost;
    this.setUpdate(update);
  }

  next();
});

export default mongoose.model<IInventoryItem>("InventoryItem", InventoryItemSchema);
