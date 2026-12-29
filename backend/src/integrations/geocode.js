import { currentName } from "../features/cities/city.names.js";
import { getJson } from "./http.js";

const GEO = "https://geocoding-api.open-meteo.com/v1";

const toCity = (r) => ({
  _id: r.id,
  name: r.name,
  region: r.admin1,
  country: r.country,
  countryCode: r.country_code,
  timezone: r.timezone,
  lat: r.latitude,
  lng: r.longitude,
});

// Only towns and cities (feature codes starting with PPL), biggest first
export const searchCities = async (q) => {
  const data = await getJson(`${GEO}/search?count=20&name=${encodeURIComponent(currentName(q))}`);
  return (data.results || [])
    .filter((r) => r.feature_code?.startsWith("PPL"))
    .sort((a, b) => (b.population || 0) - (a.population || 0))
    .slice(0, 6)
    .map(toCity);
};

export const cityById = async (id) => {
  const r = await getJson(`${GEO}/get?id=${id}`);
  return r?.id ? toCity(r) : null;
};

const distance = (a, b) => Math.hypot(a.lat - b.lat, (a.lng - b.lng) * Math.cos((a.lat * Math.PI) / 180));

// Two decimals is about 1 km: enough to find the city without sharing an exact position
export const cityNear = async (lat, lng) => {
  const here = { lat: Number(lat.toFixed(2)), lng: Number(lng.toFixed(2)) };
  const data = await getJson(`https://photon.komoot.io/reverse?lat=${here.lat}&lon=${here.lng}&lang=en`);
  const p = data.features?.[0]?.properties || {};
  // "Jaipur Municipal Corporation" and "Jaipur Tehsil" are both just Jaipur
  const plain = (n) =>
    n?.replace(
      /^(City|Municipality) of\s+|\s+(Municipal Corporation|Municipality|Tehsil|District|County)$/gi,
      "",
    );
  for (const name of new Set([p.city, p.county, p.name].map(plain).filter(Boolean))) {
    const matches = (await searchCities(name)).filter((c) => distance(c, here) < 0.5);
    if (matches.length) return matches[0];
  }
  return null;
};
