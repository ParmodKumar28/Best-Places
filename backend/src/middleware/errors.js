import mongoose from "mongoose";
import multer from "multer";
import { z } from "zod";
import { AppError } from "../utils/AppError.js";
import { removeUploads, uploadedUrls } from "./uploads.js";

const UPLOAD_MESSAGES = {
  LIMIT_FILE_SIZE: "Each photo can be up to 5 MB",
  LIMIT_UNEXPECTED_FILE: "That is too many photos",
};

const describe = (error) => {
  if (error instanceof AppError) return [error.status, error.message];
  if (error instanceof z.ZodError) return [400, error.issues[0].message];
  if (error instanceof multer.MulterError) return [400, UPLOAD_MESSAGES[error.code] || error.message];
  if (error instanceof mongoose.Error.ValidationError) return [400, Object.values(error.errors)[0].message];
  if (error.type === "entity.parse.failed") return [400, "That request could not be read"];
  // Anything else is our fault: log it, and don't show internals to visitors
  console.error(error);
  return [500, "Something went wrong on our side"];
};

export const notFound = (req) => {
  throw new AppError(404, `Not found: ${req.originalUrl}`);
};

export const errorHandler = async (error, req, res, next) => {
  await removeUploads(uploadedUrls(req)); // photos that came with a failed request
  if (res.headersSent) return next(error);
  const [status, message] = describe(error);
  res.status(status).json({ error: message });
};
