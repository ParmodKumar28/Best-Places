import { firstAnswer } from "../utils/firstAnswer.js";
import { createLimiter } from "../utils/limit.js";
import { getJson } from "./http.js";
import { KIND_KEYS, kindFromTags, tagValues } from "../features/places/place.kinds.js";

const SERVERS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
];
const PATIENCE = 6000; // a server that is silent this long is probably stuck
const FETCH_LIMIT = 5000;
const KEEP_PER_KIND = 70;

const buildQuery = ({ lat, lng }, radius) => {
  const around = `(around:${radius},${lat},${lng})`;
  return `[out:json][timeout:40];(
nwr["shop"~"^(${tagValues("shop")})$"]["name"]${around};
nwr["amenity"~"^(${tagValues("amenity")})$"]["name"]${around};
);out center tags ${FETCH_LIMIT};`;
};

// The map service slows down or refuses anyone who runs many searches at once
const oneAtATime = createLimiter(1);

const askServer = async (url, query, signal) => {
  const data = await getJson(url, {
    method: "POST",
    body: new URLSearchParams({ data: query }),
    timeout: 45000,
    signal,
  });
  // Overpass reports its own timeouts inside a normal 200 answer
  if (data.remark?.includes("error")) throw new Error(data.remark);
  return data.elements;
};

const fetchElements = (city, radius) => {
  const query = buildQuery(city, radius);
  return firstAnswer(
    SERVERS.map((url) => (signal) => askServer(url, query, signal)),
    PATIENCE,
  );
};

const titleCase = (s) => s.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
const DETAILS = {
  jewelry: "Jewellery",
  cafe: "Café",
  marketplace: "Market",
  confectionery: "Sweets",
  coffee: "Coffee",
  tea: "Tea",
};
const describe = (t) => {
  const value = (t.cuisine || t.shop || t.amenity || "").split(";")[0];
  return DETAILS[value] || titleCase(value);
};
// Some names are typed as a quoted list: "First Shop", "Second Shop"
const cleanName = (s) => (s.match(/^"([^"]+)"/)?.[1] || s).trim();
const webUrl = (u) =>
  !u ? undefined : /^https?:\/\//i.test(u) ? u : /^[\w-]+(\.[\w-]+)+/.test(u) ? `https://${u}` : undefined;

const toPlace = (el, city) => {
  const t = el.tags;
  const lat = el.lat ?? el.center?.lat;
  const lng = el.lon ?? el.center?.lon;
  if (lat == null) return null;
  const street = [t["addr:housenumber"], t["addr:street"]].filter(Boolean).join(" ");
  const name = cleanName(t["name:en"] || t.name);
  return {
    osmId: `${el.type}/${el.id}`,
    name,
    localName: cleanName(t.name) !== name ? cleanName(t.name) : undefined,
    category: kindFromTags(t),
    detail: describe(t),
    address: t["addr:full"] || [street, t["addr:suburb"]].filter(Boolean).join(", "),
    description: t["description:en"] || t.description,
    openingHours: t.opening_hours,
    phone: t.phone || t["contact:phone"],
    website: webUrl(t.website || t["contact:website"]),
    isChain: Boolean(t.brand || t["brand:wikidata"]),
    location: { lat, lng },
    // A well-described place is usually an established one. Real reviews outrank this.
    known:
      (t.opening_hours ? 3 : 0) +
      (t.website || t["contact:website"] ? 2 : 0) +
      (t.phone || t["contact:phone"] ? 1 : 0) +
      (street ? 1 : 0) +
      (t.description ? 2 : 0) +
      (t.wikidata || t.wikipedia ? 5 : 0),
    city: city.name,
    cityId: city._id,
  };
};

export const placesFromElements = (elements, city) => {
  const seen = new Set();
  const all = elements
    .map((el) => toPlace(el, city))
    .filter(Boolean)
    .sort((a, b) => b.known - a.known)
    .filter((p) => {
      // The same shop is sometimes mapped twice, a few metres apart
      const key = `${p.name.toLowerCase()}|${p.location.lat.toFixed(3)}|${p.location.lng.toFixed(3)}`;
      return !seen.has(key) && seen.add(key);
    });
  // Cap each category so 2,000 restaurants cannot crowd out four bookshops
  return KIND_KEYS.flatMap((kind) => {
    const own = all.filter((p) => p.category === kind);
    const local = own.filter((p) => !p.isChain);
    const chains = own.filter((p) => p.isChain);
    return [...local, ...chains].slice(0, KEEP_PER_KIND);
  });
};

const collectPlaces = async (city) => {
  let elements = await fetchElements(city, 5000);
  // Very dense city: the answer was cut off, so look closely at the centre instead
  if (elements.length >= FETCH_LIMIT) elements = await fetchElements(city, 1800);
  return placesFromElements(elements, city);
};

export const fetchPlaces = (city) => oneAtATime(() => collectPlaces(city));
