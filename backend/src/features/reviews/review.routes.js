import express from "express";
import { requireUser } from "../../middleware/auth.js";
import { writeLimit } from "../../middleware/rateLimits.js";
import { remove, save } from "./review.controller.js";

export const reviewRoutes = express.Router({ mergeParams: true });

reviewRoutes.use(requireUser);
reviewRoutes.post("/", writeLimit, save);
reviewRoutes.delete("/", remove);
