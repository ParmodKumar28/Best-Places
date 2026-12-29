import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import multer from "multer";
import { AppError } from "../utils/AppError.js";

export const MAX_PHOTOS = 5;
export const UPLOAD_DIR = fileURLToPath(new URL("../../uploads", import.meta.url));
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const EXTENSIONS = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };

const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    // The extension comes from the checked type, not from the visitor's file name
    filename: (req, file, done) => done(null, `${crypto.randomUUID()}${EXTENSIONS[file.mimetype]}`),
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: MAX_PHOTOS },
  fileFilter: (req, file, done) => {
    if (EXTENSIONS[file.mimetype]) done(null, true);
    else done(new AppError(400, "Photos must be JPG, PNG or WebP"));
  },
});

export const uploadPhotos = upload.array("images", MAX_PHOTOS);

export const uploadedUrls = (req) => (req.files || []).map((file) => `/uploads/${file.filename}`);

export const removeUploads = (urls = []) =>
  Promise.all(
    urls
      .filter((url) => url.startsWith("/uploads/"))
      .map((url) => fs.promises.unlink(path.join(UPLOAD_DIR, path.basename(url))).catch(() => {})),
  );
