import multer from "multer";
import path from "path";
import fs from "fs";

const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) =>
    cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, "_")}`)
});

export const upload = multer({
  storage,
  fileFilter: (_req, file, cb) => {
    const allowed = /\.(jpe?g|png|webp|bmp)$/i;
    if (!allowed.test(file.originalname)) {
      return cb(new Error("Only image files are allowed (jpg | png | webp | bmp)"));
    }
    cb(null, true);
  },
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});
