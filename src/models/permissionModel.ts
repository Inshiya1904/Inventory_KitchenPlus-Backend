import mongoose, { Schema, Document } from "mongoose";

export interface IPermission extends Document {
  userId: mongoose.Types.ObjectId;
  route: string;
  status: "pending" | "approved" | "rejected";
  requestedAt: Date;
  approvedBy?: string;
}

const permissionSchema = new Schema<IPermission>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true }, // ✅ FIXED
    route: { type: String, required: true },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    requestedAt: { type: Date, default: Date.now },
    approvedBy: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model<IPermission>("Permission", permissionSchema);
