import { KIND_KEYS } from "#/lib/kinds.js";

const TYPICAL_RATING = 3.5;
const TYPICAL_WEIGHT = 3; // how many reviews it takes to trust a place's own average

const reviewScore = ({ rating, ratingCount }) => {
  if (!ratingCount) return 0;
  const average = (rating * ratingCount + TYPICAL_RATING * TYPICAL_WEIGHT) / (ratingCount + TYPICAL_WEIGHT);
  return (average - 3) * 20;
};

// Reviews count most. Without any, well-documented local places come before chains.
export const score = (place) =>
  reviewScore(place) +
  (place.known || 0) +
  (place.source === "community" ? 3 : 0) +
  (place.images?.length ? 2 : 0) -
  (place.isChain ? 6 : 0);

export const byScore = (a, b) => score(b) - score(a) || a.name.localeCompare(b.name);
export const byName = (a, b) => a.name.localeCompare(b.name);

// Takes one of each kind in turn, so the first street is not twelve restaurants
export const mixKinds = (sorted) => {
  const lanes = KIND_KEYS.map((kind) => sorted.filter((place) => place.category === kind));
  const longest = Math.max(0, ...lanes.map((lane) => lane.length));
  return [...Array(longest).keys()].flatMap((i) => lanes.map((lane) => lane[i]).filter(Boolean));
};
