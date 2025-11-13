"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const fileUpload_1 = require("../utils/fileUpload");
const ocrController_1 = require("../controllers/ocrController");
const router = express_1.default.Router();
router.post("/upload", fileUpload_1.upload.single("file"), ocrController_1.uploadInvoice);
router.get("/drafts/:id", ocrController_1.getDraft);
router.post("/drafts/:id/save-draft", ocrController_1.saveDraft);
router.post("/drafts/:id/upload", ocrController_1.uploadDraftToInventory);
router.post("/drafts/:id/reprocess", ocrController_1.reprocessDraft);
exports.default = router;
