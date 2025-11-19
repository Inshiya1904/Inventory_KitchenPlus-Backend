/**
 * @TestCaseID: TC_OCR_001
 * @Scope: OCR Image Upload + Parsing
 */
import request from "supertest";
import app from "../app";
import fs from "fs";
import path from "path";

const tempImage = path.join(__dirname, "test.jpg");
const uploadDir = path.join(process.cwd(), "uploads");

jest.mock("../services/ocrService", () => ({
  runOCR: jest.fn().mockResolvedValue("Tomato 10 200"),
  parseOCRText: jest.fn().mockReturnValue({
    parsedItems: [{ name: "Tomato", qty: 10, cost: 200 }],
    subTotal: 200
  })
}));

beforeAll(() => {
  // 🔥 Ensure uploads directory exists (multer requirement)
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
  }

  // 🔥 Create dummy image file
  fs.writeFileSync(tempImage, "fake image data");
});

afterAll(() => {
  fs.unlinkSync(tempImage);
});

describe("🧾 OCR MODULE", () => {
  it("should upload image and create draft", async () => {
    const res = await request(app)
      .post("/api/ocr/upload")
      .attach("file", tempImage);

    expect(res.statusCode).toBe(200);
    expect(res.body.draft.subTotal).toBe(200);
  });
});
