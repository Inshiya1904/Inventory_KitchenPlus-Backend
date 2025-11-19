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
router.get("/draft/:id", ocrController_1.getDraft);
router.get("/drafts", ocrController_1.getAllDraft);
router.post("/draft/save-draft/:id", ocrController_1.saveDraft);
router.post("/draft/upload/:id", ocrController_1.uploadDraftToInventory);
router.post("/draft/reprocess/:id", ocrController_1.reprocessDraft);
exports.default = router;
