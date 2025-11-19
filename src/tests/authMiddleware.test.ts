import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../app";
import { generateTestToken } from "../utils/testUtils"; // or inline create

// If you don't have generateToken exported, we can just do it here:
const createTestToken = (id: string, role: string) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET || "testsecret");

describe("🧱 AUTH MIDDLEWARE", () => {
  it("should return 401 if no Authorization header", async () => {
    const res = await request(app).delete("/api/inventory/delete");

    expect(res.statusCode).toBe(401);
    expect(res.body.message).toBe("No token provided");
  });

  it("should return 401 for malformed token", async () => {
    const res = await request(app)
      .delete("/api/inventory/delete")
      .set("Authorization", "Bearer invalid.token.here");

    expect(res.statusCode).toBe(401);
    expect(res.body.message).toBe("Invalid token");
  });

  it("should allow access with valid admin token", async () => {
    const token = generateTestToken("fakeUserId", "admin");

    const res = await request(app)
      .delete("/api/inventory/delete")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe("Item deleted successfully!");
  });
});
