import * as cities from "./city.service.js";
import { cityId, positionInput, searchInput } from "./city.validation.js";

export const search = async (req, res) => {
  const { q } = searchInput.parse(req.query);
  res.json({ cities: q.length < 2 ? [] : await cities.search(q) });
};

export const findNear = async (req, res) => {
  res.json({ city: await cities.findNear(positionInput.parse(req.query)) });
};

export const getPlaces = async (req, res) => {
  res.json(await cities.getCityWithPlaces(cityId.parse(req.params.id)));
};

export const getWeather = async (req, res) => {
  res.json(await cities.getWeather(cityId.parse(req.params.id)));
};
