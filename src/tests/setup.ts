import mongoose from "mongoose";
import path from "path";
import dotenv from "dotenv";

dotenv.config({
  path: path.resolve(process.cwd(), ".env.test"),
});

beforeAll(async () => {
  if (!mongoose.connection.readyState) {
    await mongoose.connect(process.env.MONGO_URI!);
  }
});

afterAll(async () => {
  await mongoose.connection.close();
});
