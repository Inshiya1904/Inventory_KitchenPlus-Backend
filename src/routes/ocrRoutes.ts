import express from "express";
import { upload } from "../utils/fileUpload";
import {
  uploadInvoice,
  getDraft,
  saveDraft,
  uploadDraftToInventory,
  reprocessDraft,
  getAllDraft
} from "../controllers/ocrController";

const router = express.Router();

router.post("/upload", upload.single("file"), uploadInvoice);
router.get("/draft/:id", getDraft);
router.get("/drafts", getAllDraft);
router.post("/draft/save-draft/:id", saveDraft);
router.post("/draft/upload/:id", uploadDraftToInventory);
router.post("/draft/reprocess/:id", reprocessDraft);

export default router;
