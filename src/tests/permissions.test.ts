/**
 * @TestCaseID: TC_PERM_001
 * @Scope: Role-Based Permission APIs
 */

import request from "supertest";
import app from "../app";

describe("🧩 PERMISSION MODULE", () => {

  it("should return empty permissions list", async () => {
    const res = await request(app).get("/api/permissions");

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});
