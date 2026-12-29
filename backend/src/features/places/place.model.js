import mongoose from "mongoose";

const { ObjectId } = mongoose.Schema.Types;

const placeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    localName: String, // name in the local script, when it differs
    city: { type: String, required: true, trim: true },
    cityId: { type: Number, ref: "City" },
    address: { type: String, trim: true, maxlength: 240 },
    category: { type: String, required: true },
    detail: String, // finer type, such as a cuisine
    description: { type: String, trim: true, maxlength: 1500 },
    openingHours: { type: String, trim: true, maxlength: 200 },
    phone: { type: String, trim: true, maxlength: 60 },
    website: { type: String, trim: true, maxlength: 300 },
    location: {
      lat: { type: Number, required: true, min: -90, max: 90 },
      lng: { type: Number, required: true, min: -180, max: 180 },
    },
    look: String, // picks the drawn shopfront
    images: [String], // photos from whoever added the place
    visitorPhotos: [{ url: String, user: { type: ObjectId, ref: "User" } }],

    // Worked out from reviews, never typed in
    rating: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },

    source: { type: String, enum: ["community", "osm"], default: "community" },
    admin: { type: ObjectId, ref: "User" }, // who added it
    osmId: String,
    isChain: { type: Boolean, default: false },
    known: { type: Number, default: 0 }, // how well documented it is on the map
    importedAt: Date,
  },
  { timestamps: true },
);

placeSchema.index({ cityId: 1 });
placeSchema.index({ admin: 1 });
placeSchema.index(
  { osmId: 1, cityId: 1 },
  { unique: true, partialFilterExpression: { osmId: { $type: "string" } } },
);

// Stored as "Shop" so the records from 2024 keep working
export const Place = mongoose.model("Shop", placeSchema);
