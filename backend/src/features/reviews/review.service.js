import mongoose from "mongoose";
import { AppError } from "../../utils/AppError.js";
import { Place } from "../places/place.model.js";
import { Review } from "./review.model.js";

export const findReviews = (placeId) =>
  Review.find({ shop: placeId }).sort("-updatedAt").limit(100).populate("user", "username").lean();

export const removeReviewsOf = (placeId) => Review.deleteMany({ shop: placeId });

const refreshRating = async (placeId) => {
  const [totals] = await Review.aggregate([
    { $match: { shop: new mongoose.Types.ObjectId(placeId) } },
    { $group: { _id: null, average: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  const summary = {
    rating: totals ? Math.round(totals.average * 10) / 10 : 0,
    ratingCount: totals?.count || 0,
  };
  await Place.updateOne({ _id: placeId }, summary);
  return summary;
};

const summarise = async (placeId) => ({
  ...(await refreshRating(placeId)),
  reviews: await findReviews(placeId),
});

export const saveReview = async (placeId, { rating, text }, user) => {
  const place = mongoose.isValidObjectId(placeId) && (await Place.findById(placeId).select("admin").lean());
  if (!place) throw new AppError(404, "We could not find that place");
  if (String(place.admin) === String(user._id)) {
    throw new AppError(403, "You added this place, so its reviews come from other people");
  }
  await Review.findOneAndUpdate(
    { shop: placeId, user: user._id },
    { rating, text },
    { upsert: true, runValidators: true },
  );
  return summarise(placeId);
};

export const removeReview = async (placeId, user) => {
  if (!mongoose.isValidObjectId(placeId)) throw new AppError(404, "We could not find that place");
  await Review.deleteOne({ shop: placeId, user: user._id });
  return summarise(placeId);
};
