import { uploadedUrls } from "../../middleware/uploads.js";
import { getCity } from "../cities/city.service.js";
import * as places from "./place.service.js";
import { idsInput, placeInput } from "./place.validation.js";

const sendDetails = async (res, id, status = 200) => {
  res.status(status).json(await places.getPlaceDetails(id));
};

export const listByIds = async (req, res) => {
  res.json({ places: await places.findPlacesByIds(idsInput.parse(req.query).ids) });
};

export const listMine = async (req, res) => {
  res.json({ places: await places.findPlacesByUser(req.user._id) });
};

export const getOne = (req, res) => sendDetails(res, req.params.id);

export const create = async (req, res) => {
  const { cityId, keepImages: _unused, ...fields } = placeInput.parse(req.body);
  const place = await places.createPlace(fields, await getCity(cityId), uploadedUrls(req), req.user);
  res.status(201).json({ place });
};

export const update = async (req, res) => {
  const { cityId, ...fields } = placeInput.parse(req.body);
  const city = await getCity(cityId);
  res.json({ place: await places.updatePlace(req.params.id, fields, city, uploadedUrls(req), req.user) });
};

export const remove = async (req, res) => {
  await places.removePlace(req.params.id, req.user);
  res.json({ ok: true });
};

export const addPhotos = async (req, res) => {
  await places.addVisitorPhotos(req.params.id, uploadedUrls(req), req.user);
  await sendDetails(res, req.params.id, 201);
};

export const removePhoto = async (req, res) => {
  await places.removeVisitorPhoto(req.params.id, req.params.photoId, req.user);
  await sendDetails(res, req.params.id);
};
