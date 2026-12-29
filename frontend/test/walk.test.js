import assert from "node:assert/strict";
import { test } from "node:test";
import { bestOrder, schedule } from "#/features/walk/plan.js";
import { directionsUrl } from "#/lib/geo.js";

const at = (name, lng, openingHours) => ({ name, openingHours, location: { lat: 0, lng } });
const order = (places) => places.map((place) => place.name).join("");
const morning = { day: 0, start: 600, stay: 30 };

test("goes along the line, not back and forth", () => {
  const places = [at("b", 0.01), at("d", 0.03), at("a", 0), at("c", 0.02)];
  assert.match(order(bestOrder(places, morning)), /^(abcd|dcba)$/);
});

test("takes a longer way round to find a door open", () => {
  // a closes early and b opens late, so the short way (a, b, c) finds b shut
  const places = [at("a", 0, "09:00-10:20"), at("b", 0.001, "11:00-20:00"), at("c", 0.02)];
  const best = bestOrder(places, morning);
  assert.equal(order(best), "acb");
  assert.ok(schedule(best, morning).every((stop) => stop.state !== "closed"));
});

test("arrival times add walking and staying, and roll into the next day", () => {
  const stops = schedule([at("a", 0), at("b", 0.01, "Tu 00:00-03:00")], { day: 0, start: 1430, stay: 30 });
  assert.equal(stops[0].arrive, 1430);
  assert.equal(stops[1].arrive, 1430 + 30 + stops[1].walking);
  assert.ok(stops[1].walking > 15 && stops[1].walking < 25);
  assert.equal(stops[1].state, "open");
});

test("large walks are planned quickly, and small ones do not break", () => {
  const many = [...Array(40).keys()].map((i) => at(`p${i}`, ((i * 17) % 40) / 1000));
  const started = performance.now();
  assert.equal(new Set(bestOrder(many, morning)).size, 40);
  const eight = [...Array(8).keys()].map((i) =>
    at(`e${i}`, ((i * 5) % 8) / 1000, i % 2 ? "12:00-13:00" : "10:00-11:00"),
  );
  assert.equal(new Set(bestOrder(eight, morning)).size, 8);
  assert.ok(performance.now() - started < 1000);
  assert.deepEqual(bestOrder([], morning), []);
  assert.equal(bestOrder([many[0]], morning).length, 1);
});

test("directions pass every stop in order", () => {
  const url = new URL(directionsUrl([at("a", 0), at("b", 1), at("c", 2), at("d", 3)]));
  assert.equal(url.searchParams.get("waypoints"), "0,1|0,2");
});
