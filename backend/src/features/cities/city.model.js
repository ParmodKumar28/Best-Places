import mongoose from "mongoose";

// _id is the GeoNames id, so the same city always has the same address on the site
const citySchema = new mongoose.Schema(
  {
    _id: Number,
    name: { type: String, required: true },
    region: String,
    country: String,
    countryCode: String,
    timezone: String,
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    importedAt: Date, // when places were last pulled from OpenStreetMap
  },
  { timestamps: true },
);

export const City = mongoose.model("City", citySchema);
