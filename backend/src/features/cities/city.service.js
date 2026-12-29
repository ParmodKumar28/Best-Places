import { cityById, cityNear, searchCities } from "../../integrations/geocode.js";
import { fetchWeather } from "../../integrations/weather.js";
import { AppError } from "../../utils/AppError.js";
import { createCache } from "../../utils/cache.js";
import { findPlacesInCity } from "../places/place.service.js";
import { ensureImported } from "./city.import.js";
import { City } from "./city.model.js";

const cachedSearch = createCache({ maxAge: 24 * 60 * 60_000 });
const cachedWeather = createCache({ maxAge: 15 * 60_000 });

export const search = async (q) => {
  try {
    return await cachedSearch(q.toLowerCase(), () => searchCities(q));
  } catch {
    throw new AppError(502, "City search is not answering. Please try again.");
  }
};

export const findNear = async ({ lat, lng }) => {
  const city = await cityNear(lat, lng).catch(() => null);
  if (!city) throw new AppError(404, "We could not work out your city. Try typing its name.");
  return city;
};

export const getCity = async (id) => {
  const saved = await City.findById(id);
  if (saved) return saved;
  const found = await cityById(id).catch(() => null);
  if (!found) throw new AppError(404, "We could not find that city");
  return City.findOneAndUpdate({ _id: id }, found, { upsert: true, returnDocument: "after" });
};

export const getCityWithPlaces = async (id) => {
  const city = await getCity(id);
  const imported = await ensureImported(city);
  const places = await findPlacesInCity(city);
  if (!imported && !places.length) {
    throw new AppError(503, "The open map is busy right now. Please try again in a moment.");
  }
  return { city, places };
};

export const getWeather = async (id) => {
  const city = await getCity(id);
  try {
    return await cachedWeather(city._id, () => fetchWeather(city));
  } catch {
    throw new AppError(502, "The weather is not available right now");
  }
};
