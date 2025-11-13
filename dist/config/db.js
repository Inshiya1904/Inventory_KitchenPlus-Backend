"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectDB = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const connectDB = async () => {
    const uri = process.env.MONGO_URI;
    if (!uri) {
        console.error("MONGO_URI not set in .env");
        process.exit(1);
    }
    try {
        const conn = await mongoose_1.default.connect(uri);
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    }
    catch (err) {
        console.error("❌ Database connection failed:", err);
        process.exit(1);
    }
};
exports.connectDB = connectDB;
