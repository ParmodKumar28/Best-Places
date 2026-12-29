import express from "express";
import { requireUser } from "../../middleware/auth.js";
import { writeLimit } from "../../middleware/rateLimits.js";
import { uploadPhotos } from "../../middleware/uploads.js";
import {
  addPhotos,
  create,
  getOne,
  listByIds,
  listMine,
  remove,
  removePhoto,
  update,
} from "./place.controller.js";

export const placeRoutes = express.Router();

// Anyone can look
placeRoutes.get("/", listByIds);
placeRoutes.get("/mine", requireUser, listMine);
placeRoutes.get("/:id", getOne);

// Signed-in people can add places and photos; the service checks who may change them
placeRoutes.post("/", requireUser, writeLimit, uploadPhotos, create);
placeRoutes.put("/:id", requireUser, writeLimit, uploadPhotos, update);
placeRoutes.delete("/:id", requireUser, remove);
placeRoutes.post("/:id/photos", requireUser, writeLimit, uploadPhotos, addPhotos);
placeRoutes.delete("/:id/photos/:photoId", requireUser, removePhoto);
