import mongoose, { Document, Schema } from "mongoose";

export interface IParsedItem {
  name: string;
  qty: number;
  unit?: string;
  unitCost?: number;
  cost?: number;
  notes?: string;
}

export interface IDraftInvoice extends Document {
  imageUrl: string;
  fileName?: string;
  status: "pending" | "processed" | "failed" | "reviewed";
  parsedItems: IParsedItem[];
  subTotal?: number;
  errorMessage?: string;
  createdBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ParsedItemSchema = new Schema<IParsedItem>({
  name: String,
  qty: Number,
  unit: String,
  unitCost: Number,
  cost: Number,
  notes: String
});

const DraftInvoiceSchema = new Schema<IDraftInvoice>(
  {
    imageUrl: { type: String, required: true },
    fileName: String,
    status: { type: String, default: "pending" },
    parsedItems: [ParsedItemSchema],
    subTotal: Number,
    errorMessage: String,
    createdBy: { type: Schema.Types.ObjectId, ref: "User" }
  },
  { timestamps: true }
);

export default mongoose.model<IDraftInvoice>("DraftInvoice", DraftInvoiceSchema);
