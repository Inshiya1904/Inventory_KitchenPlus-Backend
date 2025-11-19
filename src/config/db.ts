import mongoose from "mongoose";

export const connectDB = async () => {
  if (process.env.NODE_ENV === "test") {
    console.log("🧪 Skipping MongoDB Atlas connection (test mode)");
    return;
  }

  try {
    const conn = await mongoose.connect(process.env.MONGO_URI!);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (err) {
    console.error("❌ Database connection failed:", err);
    process.exit(1);
  }
};
