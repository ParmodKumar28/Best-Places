// The categories visitors browse by, and the OpenStreetMap tags behind each one
export const KINDS = {
  food: { amenity: ["restaurant", "fast_food", "food_court"] },
  cafe: { amenity: ["cafe"], shop: ["coffee", "tea"] },
  sweets: { amenity: ["ice_cream"], shop: ["bakery", "confectionery", "pastry", "chocolate"] },
  clothes: { shop: ["clothes", "shoes", "fabric", "boutique", "tailor", "bag", "fashion_accessories"] },
  jewellery: { shop: ["jewelry", "watches"] },
  books: { shop: ["books", "stationery"] },
  crafts: { shop: ["craft", "gift", "art", "antiques", "pottery", "carpet", "interior_decoration"] },
  market: { amenity: ["marketplace"], shop: ["mall", "department_store"] },
  more: {},
};

export const KIND_KEYS = Object.keys(KINDS);

// Categories used by the 2024 admin panel
const LEGACY = { clothing: "clothes", jewelry: "jewellery" };
export const toKind = (category = "") => {
  const c = String(category).toLowerCase();
  const kind = LEGACY[c] || c;
  return KIND_KEYS.includes(kind) ? kind : "more";
};

export const kindFromTags = (tags) =>
  KIND_KEYS.find((k) => ["shop", "amenity"].some((t) => KINDS[k][t]?.includes(tags[t]))) || "more";

// Every value we ask OpenStreetMap for under one tag, as a regular expression
export const tagValues = (tag) =>
  Object.values(KINDS)
    .flatMap((kind) => kind[tag] || [])
    .join("|");
