import { http } from "#/lib/http.js";

export const searchCities = async (q) => (await http.get(`/cities/search?q=${encodeURIComponent(q)}`)).cities;

// Two decimals is about 1 km: enough to find the city without sending an exact position
export const cityAround = async ({ lat, lng }) =>
  (await http.get(`/cities/near?lat=${lat.toFixed(2)}&lng=${lng.toFixed(2)}`)).city;

export const loadWeather = (id) => http.get(`/cities/${id}/weather`);

// Remembered while the site is open, so going back to a city is instant
const cities = new Map();

export const loadCity = (id) => {
  const key = String(id);
  if (!cities.has(key)) {
    const request = http.get(`/cities/${key}/places`);
    request.catch(() => cities.delete(key));
    cities.set(key, request);
  }
  return cities.get(key);
};

export const forgetCity = (id) => cities.delete(String(id));

const slug = (name) =>
  name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "city";

export const cityPath = (city) => `/city/${slug(city.name)}-${city._id}`;
export const cityIdFrom = (path) => path.match(/(\d+)$/)?.[1];
