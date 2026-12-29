import mongoose from "mongoose";
import { z } from "zod";
import { cityId } from "../cities/city.validation.js";
import { KIND_KEYS } from "./place.kinds.js";

const optionalText = (max, label) =>
  z.string().trim().max(max, `${label} can be up to ${max} characters`).default("");

// Forms with photos send everything as text, so lists and points arrive as JSON
const json = (schema, message) =>
  z
    .string(message)
    .transform((text, context) => {
      try {
        return JSON.parse(text);
      } catch {
        context.addIssue({ code: "custom", message });
        return z.NEVER;
      }
    })
    .pipe(schema);

const PIN_MESSAGE = "Drop a pin on the map to show where it is";
const pin = z.object(
  {
    lat: z.number(PIN_MESSAGE).min(-90, PIN_MESSAGE).max(90, PIN_MESSAGE),
    lng: z.number(PIN_MESSAGE).min(-180, PIN_MESSAGE).max(180, PIN_MESSAGE),
  },
  PIN_MESSAGE,
);

// Only what people may set: rating, source and owner are never read from a request
export const placeInput = z.object({
  name: z
    .string("Give the place a name")
    .trim()
    .min(1, "Give the place a name")
    .max(120, "That name is too long"),
  category: z.enum(KIND_KEYS, "Pick a category"),
  cityId,
  location: json(pin, PIN_MESSAGE),
  address: optionalText(240, "The address"),
  description: optionalText(1500, "The description"),
  openingHours: optionalText(200, "The hours"),
  phone: optionalText(60, "The phone number"),
  website: optionalText(300, "The website").refine(
    (url) => !url || /^https?:\/\/\S+$/i.test(url),
    "The website should start with http:// or https://",
  ),
  look: z.string().max(24).optional(),
  keepImages: json(z.array(z.string()), "The photos could not be read").optional(),
});

const MAX_IDS = 20;
export const idsInput = z.object({
  ids: z
    .string("Ask for places by their ids")
    .transform((text) => [...new Set(text.split(","))].filter(mongoose.isValidObjectId).slice(0, MAX_IDS)),
});
