"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const server_1 = __importDefault(require("../server")); // make sure server exports express app
describe("API Testing", () => {
    it("should return OCR draft data", async () => {
        const res = await (0, supertest_1.default)(server_1.default).get("/api/ocr/draft");
        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty("message");
    });
    it("should upload an OCR image", async () => {
        const res = await (0, supertest_1.default)(server_1.default)
            .post("/api/ocr/upload")
            .attach("file", "tests/sample-image.png"); // sample image for test
        expect(res.status).toBe(201);
    });
    it("should fetch inventory items", async () => {
        const res = await (0, supertest_1.default)(server_1.default).get("/api/inventory");
        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
    });
});
