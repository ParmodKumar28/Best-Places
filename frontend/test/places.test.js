import assert from "node:assert/strict";
import { test } from "node:test";
import { filterPlaces } from "#/features/places/filterPlaces.js";
import { moodsFor } from "#/features/places/moods.js";
import { byScore, mixKinds } from "#/features/places/ranking.js";

const make = (name, more) => ({
  name,
  rating: 0,
  ratingCount: 0,
  category: "food",
  location: { lat: 0, lng: 0 },
  ...more,
});
const names = (places) => places.map((place) => place.name);
const noon = { day: 1, minutes: 720 };
const none = { q: "", kind: "", mood: "", sort: "best", openNow: false, local: false };

test("ranking: loved places first, poor ones and chains last", () => {
  const places = [
    make("chain", { isChain: true, known: 6 }),
    make("poor", { rating: 1, ratingCount: 10 }),
    make("plain", { known: 3 }),
    make("loved", { rating: 4.8, ratingCount: 10 }),
  ];
  assert.deepEqual(names(places.sort(byScore)), ["loved", "plain", "chain", "poor"]);
});

test("one of each kind in turn, nothing lost", () => {
  const places = [make("a"), make("b"), make("c", { category: "books" }), make("d")];
  assert.deepEqual(names(mixKinds(places)), ["a", "c", "b", "d"]);
  assert.deepEqual(mixKinds([]), []);
});

test("filters work together, and counts ignore the picked kind", () => {
  const places = [
    make("Café São", { category: "cafe", openingHours: "10:00-20:00" }),
    make("Night Bar", { openingHours: "20:00-02:00" }),
    make("Big Chain", { isChain: true, openingHours: "24/7" }),
    make("No Hours"),
  ];
  const run = (filters) =>
    filterPlaces(places, { ...none, ...filters }, noon, { centre: { lat: 0, lng: 0 } });
  assert.deepEqual(names(run({ openNow: true, local: true }).list), ["Café São"]);
  assert.deepEqual(names(run({ q: "cafe sao" }).list), ["Café São"]);
  assert.deepEqual(run({ kind: "cafe" }).counts, { cafe: 1, food: 3 });
  assert.equal(run({ kind: "cafe" }).total, 4);
});

test("nearest first puts places without a position last", () => {
  const places = [
    make("lost", { location: null }),
    make("far", { location: { lat: 1, lng: 0 } }),
    make("close"),
  ];
  const { list } = filterPlaces(places, { ...none, sort: "near" }, noon, { centre: { lat: 0, lng: 0 } });
  assert.deepEqual(names(list), ["close", "far", "lost"]);
});

test("a mood is offered only when enough places fit it", () => {
  const late = (name) => make(name, { openingHours: "18:00-02:00" });
  assert.deepEqual(moodsFor([late("a"), late("b")], 1), []);
  assert.deepEqual(
    moodsFor([late("a"), late("b"), late("c")], 1).map(([key]) => key),
    ["late"],
  );
});
