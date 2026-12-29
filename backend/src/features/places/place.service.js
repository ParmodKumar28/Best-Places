import mongoose from "mongoose";
import { MAX_PHOTOS, removeUploads } from "../../middleware/uploads.js";
import { AppError } from "../../utils/AppError.js";
import { namesOf } from "../cities/city.names.js";
import { City } from "../cities/city.model.js";
import { findReviews, removeReviewsOf } from "../reviews/review.service.js";
import { User } from "../users/user.model.js";
import { toPublicPlace } from "./place.mapper.js";
import { Place } from "./place.model.js";

const MAX_VISITOR_PHOTOS = 20;
const LIST_FIELDS =
  "name localName city cityId address category detail openingHours look images location rating ratingCount source isChain known";

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const isSame = (a, b) => String(a) === String(b);

// Reading

export const findPlace = async (id) => {
  const place = mongoose.isValidObjectId(id) && (await Place.findById(id).lean());
  if (!place) throw new AppError(404, "We could not find that place");
  return toPublicPlace(place);
};

export const getPlaceDetails = async (id) => {
  const place = await findPlace(id);
  const [reviews, city] = await Promise.all([
    findReviews(id),
    place.cityId ? City.findById(place.cityId).lean() : null,
    Place.populate(place, { path: "visitorPhotos.user", select: "username" }),
  ]);
  return { place, reviews, city };
};

export const findPlacesInCity = async (city) => {
  // Records from 2024 only stored the city's name
  const names = namesOf(city.name).map((name) => new RegExp(`^\\s*${escapeRegex(name)}\\s*$`, "i"));
  const places = await Place.find({
    $or: [{ cityId: city._id }, { cityId: { $exists: false }, city: { $in: names } }],
  })
    .select(LIST_FIELDS)
    .lean();
  return places.map(toPublicPlace);
};

// Keeps the order it was asked in, because a shared walk depends on it
export const findPlacesByIds = async (ids) => {
  const places = await Place.find({ _id: { $in: ids } })
    .select(LIST_FIELDS)
    .lean();
  const byId = new Map(places.map((place) => [String(place._id), toPublicPlace(place)]));
  return ids.map((id) => byId.get(id)).filter(Boolean);
};

export const findPlacesByUser = async (userId) => {
  const places = await Place.find({ admin: userId }).sort("-createdAt").lean();
  return places.map(toPublicPlace);
};

// Writing

const findOwnPlace = async (id, user) => {
  const place = await findPlace(id);
  if (!user.isAdmin && !isSame(place.admin, user._id)) {
    throw new AppError(403, "Only the person who added this place can change it");
  }
  return place;
};

export const createPlace = async (fields, city, images, user) => {
  const place = await Place.create({ ...fields, city: city.name, cityId: city._id, images, admin: user._id });
  await User.updateOne({ _id: user._id }, { $addToSet: { shops: place._id } });
  return toPublicPlace(place.toObject());
};

export const updatePlace = async (id, { keepImages, ...fields }, city, newImages, user) => {
  const place = await findOwnPlace(id, user);
  // Only photos this place already has can be kept
  const kept = keepImages ? place.images.filter((url) => keepImages.includes(url)) : place.images;
  const images = [...kept, ...newImages];
  if (images.length > MAX_PHOTOS) throw new AppError(400, `A place can have up to ${MAX_PHOTOS} photos`);

  const updated = await Place.findByIdAndUpdate(
    id,
    { ...fields, city: city.name, cityId: city._id, images },
    { returnDocument: "after", runValidators: true },
  ).lean();
  await removeUploads(place.images.filter((url) => !kept.includes(url)));
  return toPublicPlace(updated);
};

export const removePlace = async (id, user) => {
  const place = await findOwnPlace(id, user);
  await Place.deleteOne({ _id: id });
  await Promise.all([
    removeReviewsOf(id),
    User.updateOne({ _id: place.admin }, { $pull: { shops: place._id } }),
    removeUploads([...place.images, ...(place.visitorPhotos || []).map((photo) => photo.url)]),
  ]);
};

// Photos from visitors

export const addVisitorPhotos = async (id, urls, user) => {
  if (!urls.length) throw new AppError(400, "Choose a photo first");
  const photos = urls.map((url) => ({ url, user: user._id }));
  // The limit is part of the query, so two uploads at once cannot both slip under it
  const { matchedCount } = await Place.updateOne(
    {
      _id: (await findPlace(id))._id,
      [`visitorPhotos.${MAX_VISITOR_PHOTOS - urls.length}`]: { $exists: false },
    },
    { $push: { visitorPhotos: { $each: photos } } },
  );
  if (!matchedCount) throw new AppError(400, `A place can have up to ${MAX_VISITOR_PHOTOS} visitor photos`);
};

export const removeVisitorPhoto = async (id, photoId, user) => {
  const place = await findPlace(id);
  const photo = (place.visitorPhotos || []).find((item) => isSame(item._id, photoId));
  if (!photo) throw new AppError(404, "We could not find that photo");
  if (!user.isAdmin && !isSame(photo.user, user._id)) {
    throw new AppError(403, "Only the person who added this photo can remove it");
  }
  await Place.updateOne({ _id: id }, { $pull: { visitorPhotos: { _id: photo._id } } });
  await removeUploads([photo.url]);
};
