import { toKind } from "./place.kinds.js";

const isRealPoint = (point) => point && Math.abs(point.lat) <= 90 && Math.abs(point.lng) <= 180;

const tidyImage = (url) => url.replace(/\\/g, "/").replace(/^http:\/\/localhost:\d+(?=\/uploads\/)/, "");

// Records from 2024 can have old category names, positions such as 222,222, and photo
// links like "http://localhost:8000/uploads\photo.png". Tidy them as they are read.
export const toPublicPlace = (place) => ({
  ...place,
  category: toKind(place.category),
  location: isRealPoint(place.location) ? place.location : null,
  images: (place.images || []).map(tidyImage),
});
