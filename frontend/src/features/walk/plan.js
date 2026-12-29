import { metres } from "#/lib/geo.js";
import { status } from "#/lib/hours.js";
import { DAY } from "#/lib/time.js";

const WALKING_SPEED = 75; // metres a minute
const STREETS_ARE_LONGER = 1.3; // than the straight line between two places
const TRY_EVERY_ORDER_UP_TO = 8;

const walkingMinutes = (distance) => Math.round((distance * STREETS_ARE_LONGER) / WALKING_SPEED);

const timeAt = (day, minutes) => ({ day: (day + Math.floor(minutes / DAY)) % 7, minutes: minutes % DAY });

// When you reach each stop, and whether it will be open.
// settings: { day, start, stay } with start and stay in minutes
export const schedule = (order, { day, start, stay }) => {
  let clock = start;
  return order.map((place, i) => {
    const distance = i ? metres(order[i - 1].location, place.location) : 0;
    const walking = walkingMinutes(distance);
    const arrive = clock + walking;
    clock = arrive + stay;
    return { place, distance, walking, arrive, ...status(place.openingHours, timeAt(day, arrive)) };
  });
};

const summarise = (order, settings) => {
  const plan = schedule(order, settings);
  return {
    order,
    shut: plan.filter((stop) => stop.state === "closed").length,
    length: plan.reduce((total, stop) => total + stop.distance, 0),
  };
};

// Avoiding closed doors matters more than a shorter walk
const isBetter = (a, b) => a.shut < b.shut || (a.shut === b.shut && a.length < b.length);

// Looks at every order, dropping one as soon as it is worse than the best so far
const tryEveryOrder = (places, { day, start, stay }) => {
  let best = { order: places, shut: Infinity, length: Infinity };
  const visit = (order, left, leaveAt, shut, length) => {
    if (!isBetter({ shut, length }, best)) return;
    if (!left.length) {
      best = { order, shut, length };
      return;
    }
    for (const place of left) {
      const distance = order.length ? metres(order.at(-1).location, place.location) : 0;
      const arrive = leaveAt + walkingMinutes(distance);
      const isShut = status(place.openingHours, timeAt(day, arrive)).state === "closed";
      const rest = left.filter((other) => other !== place);
      visit([...order, place], rest, arrive + stay, shut + isShut, length + distance);
    }
  };
  visit([], places, start, 0, 0);
  return best.order;
};

const nearestNext = (first, places) => {
  const left = places.filter((place) => place !== first);
  const order = [first];
  while (left.length) {
    const here = order.at(-1).location;
    left.sort((a, b) => metres(here, a.location) - metres(here, b.location));
    order.push(left.shift());
  }
  return order;
};

export const bestOrder = (places, settings) => {
  if (places.length < 2) return places;
  if (places.length <= TRY_EVERY_ORDER_UP_TO) return tryEveryOrder(places, settings);
  return places
    .map((first) => summarise(nearestNext(first, places), settings))
    .reduce((best, option) => (isBetter(option, best) ? option : best)).order;
};
