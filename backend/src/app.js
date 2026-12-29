import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import compression from "compression";
import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { cityRoutes } from "./features/cities/city.routes.js";
import { placeRoutes } from "./features/places/place.routes.js";
import { reviewRoutes } from "./features/reviews/review.routes.js";
import { userRoutes } from "./features/users/user.routes.js";
import { errorHandler, notFound } from "./middleware/errors.js";
import { UPLOAD_DIR } from "./middleware/uploads.js";

const SITE_DIR = fileURLToPath(new URL("../../frontend/dist", import.meta.url));

// After `npm run build` in frontend/, this one server also hosts the website
const serveSite = (app) => {
  if (!fs.existsSync(SITE_DIR)) return;
  app.use(express.static(SITE_DIR));
  app.get("/{*path}", (req, res) => res.sendFile(path.join(SITE_DIR, "index.html")));
};

export const createApp = () => {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", env.trustProxy);

  app.use(compression());
  app.use(cors());
  app.use(express.json({ limit: "100kb" }));

  app.use("/uploads", express.static(UPLOAD_DIR));
  app.use("/api/users", userRoutes);
  app.use("/api/cities", cityRoutes);
  app.use("/api/places", placeRoutes);
  app.use("/api/places/:placeId/reviews", reviewRoutes);
  app.use(["/api", "/uploads"], notFound);

  serveSite(app);
  app.use(notFound);
  app.use(errorHandler);
  return app;
};
