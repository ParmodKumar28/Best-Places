import express from "express";
import { searchLimit } from "../../middleware/rateLimits.js";
import { findNear, getPlaces, getWeather, search } from "./city.controller.js";

export const cityRoutes = express.Router();

cityRoutes.use(searchLimit);
cityRoutes.get("/search", search);
cityRoutes.get("/near", findNear);
cityRoutes.get("/:id/places", getPlaces);
cityRoutes.get("/:id/weather", getWeather);
