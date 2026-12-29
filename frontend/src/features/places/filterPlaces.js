import { byDistanceFrom } from "#/lib/geo.js";
import { status } from "#/lib/hours.js";
import { KINDS } from "#/lib/kinds.js";
import { MOODS } from "./moods.js";
import { byName, byScore, mixKinds } from "./ranking.js";

const plain = (text = "") =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const searchText = (place) =>
  plain([place.name, place.localName, place.detail, place.address, KINDS[place.category].label].join(" "));

const matches = ({ q, openNow, local, mood }, time) => {
  const words = plain(q).split(/\s+/).filter(Boolean);
  const moodTest = MOODS[mood]?.test;
  return (place) =>
    (!openNow || status(place.openingHours, time).state === "open") &&
    (!local || !place.isChain) &&
    (!moodTest || moodTest(place, time.day)) &&
    words.every((word) => searchText(place).includes(word));
};

const sortPlaces = (places, { sort, kind }, { centre, me }) => {
  if (sort === "name") return places.sort(byName);
  if (sort === "near") return places.sort(byDistanceFrom(centre));
  if (sort === "me" && me) return places.sort(byDistanceFrom(me));
  places.sort(byScore);
  return kind ? places : mixKinds(places);
};

const countKinds = (places) => {
  const counts = {};
  for (const { category } of places) counts[category] = (counts[category] || 0) + 1;
  return counts;
};

// The places to show, and how many of each kind match before a kind is picked
export const filterPlaces = (places, filters, time, points) => {
  const matching = places.filter(matches(filters, time));
  const ofKind = matching.filter((place) => !filters.kind || place.category === filters.kind);
  return {
    list: sortPlaces(ofKind, filters, points),
    counts: countKinds(matching),
    total: matching.length,
  };
};

export const countOpen = (places, time) => {
  const states = places.map((place) => status(place.openingHours, time).state);
  return {
    open: states.filter((state) => state === "open").length,
    listed: states.filter((state) => state !== "unknown").length,
  };
};
