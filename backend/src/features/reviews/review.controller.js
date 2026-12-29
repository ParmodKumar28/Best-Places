import { z } from "zod";
import * as reviews from "./review.service.js";

const RATING_MESSAGE = "Pick a rating from 1 to 5";
const reviewInput = z.object({
  rating: z.number(RATING_MESSAGE).int(RATING_MESSAGE).min(1, RATING_MESSAGE).max(5, RATING_MESSAGE),
  text: z.string().trim().max(1000, "A review can be up to 1,000 characters").default(""),
});

export const save = async (req, res) => {
  const input = reviewInput.parse(req.body);
  res.status(201).json(await reviews.saveReview(req.params.placeId, input, req.user));
};

export const remove = async (req, res) => {
  res.json(await reviews.removeReview(req.params.placeId, req.user));
};
