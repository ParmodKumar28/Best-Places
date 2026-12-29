import { fetchPlaces } from "../../integrations/openStreetMap.js";
import { Place } from "../places/place.model.js";
import { City } from "./city.model.js";

const MAX_AGE = 30 * 24 * 60 * 60 * 1000;
const running = new Map(); // one import per city, however many people ask at once

const savePlaces = (places, importedAt) =>
  Place.bulkWrite(
    places.map((place) => ({
      updateOne: {
        filter: { osmId: place.osmId, cityId: place.cityId },
        update: { $set: { ...place, source: "osm", importedAt } },
        upsert: true,
      },
    })),
    { ordered: false },
  );

// Drops places that have left the map, unless people reviewed or photographed them here
const removeStale = (cityId, importedAt) =>
  Place.deleteMany({
    cityId,
    source: "osm",
    importedAt: { $lt: importedAt },
    ratingCount: { $not: { $gt: 0 } },
    "visitorPhotos.0": { $exists: false },
  });

const importCity = async (city) => {
  const places = await fetchPlaces(city);
  const importedAt = new Date();
  if (places.length) {
    await savePlaces(places, importedAt);
    await removeStale(city._id, importedAt);
  }
  await City.updateOne({ _id: city._id }, { importedAt });
};

const startImport = (city) => {
  if (!running.has(city._id)) {
    running.set(
      city._id,
      importCity(city).finally(() => running.delete(city._id)),
    );
  }
  return running.get(city._id);
};

// Resolves to false when the city has no places yet and the map service did not answer
export const ensureImported = async (city) => {
  if (city.importedAt && Date.now() - city.importedAt < MAX_AGE) return true;
  const job = startImport(city).then(
    () => true,
    (error) => {
      const reasons = (error.errors || [error]).map((e) => e.message).join("; ");
      console.warn(`Import of ${city.name} failed: ${reasons}`);
      return false;
    },
  );
  // With older places to show, let the refresh finish in the background
  return city.importedAt ? true : job;
};
