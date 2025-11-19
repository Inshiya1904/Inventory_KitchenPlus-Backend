/**
 * @TestCaseID: TC_INV_001
 * @Author: Shahina Sheikh
 * @Scope: Inventory CRUD APIs
 */

import request from "supertest";
import app from "../app";
import InventoryItem from "../models/InventoryItem";

describe("📦 INVENTORY MODULE", () => {
  it("should add item", async () => {
    const res = await request(app)
      .post("/api/inventory")
      .send({
        name: "Tomato",
        qty: 10,
        unitCost: 20
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.totalCost).toBe(200);
  });

  it("should update qty and auto-recalculate totalCost", async () => {
    const item = await InventoryItem.create({
      name: "Onion",
      qty: 5,
      unitCost: 10
    });

    const res = await request(app)
      .put(`/api/inventory/${item._id}`)
      .send({ qty: 20 });

    expect(res.statusCode).toBe(200);
    expect(res.body.totalCost).toBe(200);
  });

  it("should soft delete item", async () => {
    const item = await InventoryItem.create({
      name: "Garlic",
      qty: 2,
      unitCost: 40
    });

    const res = await request(app)
      .delete(`/api/inventory/${item._id}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.item.status).toBe("deleted");
  });
});
