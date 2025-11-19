/**
 * @TestCaseID: TC_AUTH_001
 * @Author: Shahina Sheikh
 * @CreatedOn: 2025-11-13
 * @Scope: Admin Authentication APIs
 */

import request from "supertest";
import app from "../app";
import User from "../models/userModel";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

describe("🔐 AUTH MODULE", () => {
  beforeAll(async () => {
    // DB connection is done in setup.ts (mongodb-memory-server)
    await User.deleteMany({});

    const hashedPassword = await bcrypt.hash("Admin@123", 10);

    await User.create({
      name: "Test Admin",
      email: "admin@test.com",
      password: hashedPassword,
      role: "admin",
    });
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  it("should login successfully", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({
        email: "admin@test.com",
        password: "Admin@123",
      });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("token");
    expect(res.body.role).toBe("admin");
  });

  it("should return 404 for non-existing email", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({
        email: "doesnotexist@test.com",
        password: "SomePass123!",
      });

    expect(res.statusCode).toBe(404);
    expect(res.body.message).toBe("User not found");
  });

  it("should return 401 for invalid password", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({
        email: "admin@test.com",
        password: "WrongPassword123!",
      });

    expect(res.statusCode).toBe(401);
    expect(res.body.message).toBe("Invalid password");
  });

  it("should not allow creating another admin", async () => {
    // First login as admin to get token (if your route uses auth)
    const loginRes = await request(app)
      .post("/api/auth/login")
      .send({
        email: "admin@test.com",
        password: "Admin@123",
      });

    const token = loginRes.body.token;

    const res = await request(app)
      .post("/api/auth/create-user")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Another Admin",
        email: "anotheradmin@test.com",
        password: "Admin2@123",
        role: "admin",
      });

    expect(res.statusCode).toBe(403);
    expect(res.body.message).toBe("Cannot create another admin");
  });

  it("should reject weak password for new user", async () => {
    const loginRes = await request(app)
      .post("/api/auth/login")
      .send({
        email: "admin@test.com",
        password: "Admin@123",
      });

    const token = loginRes.body.token;

    const res = await request(app)
      .post("/api/auth/create-user")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Weak Staff",
        email: "weakstaff@test.com",
        password: "weak", // ❌ too weak
        role: "staff",
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toContain("Password must be at least 8 chars");
  });

  it("should create manager with strong password", async () => {
    const loginRes = await request(app)
      .post("/api/auth/login")
      .send({
        email: "admin@test.com",
        password: "Admin@123",
      });

    const token = loginRes.body.token;

    const res = await request(app)
      .post("/api/auth/create-user")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "New Manager",
        email: "manager@test.com",
        password: "Manager@123",
        role: "manager",
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.message).toBe("manager created successfully");
    expect(res.body.user).toBeDefined();
    expect(res.body.user.email).toBe("manager@test.com");
  });
});
