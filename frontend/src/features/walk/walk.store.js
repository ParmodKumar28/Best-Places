import { createStore } from "#/lib/createStore.js";
import { toast } from "#/lib/toast.js";

export const stops = createStore([], "walk");
export const planSettings = createStore({ start: "10:00", stay: 30 }, "walkPlan");
const ownOrder = createStore([], "walkOwnOrder"); // cities whose stops were put in order by hand

export const cityKeyOf = (place) => String(place.cityId || place.city);
export const useOwnOrder = (cityKey) => ownOrder.use().includes(cityKey);

export const hasStop = (list, place) => list.some((stop) => stop._id === place._id);

export const removeStop = (id) => stops.set((list) => list.filter((stop) => stop._id !== id));

export const toggleStop = (place) => {
  if (hasStop(stops.get(), place)) {
    removeStop(place._id);
    toast(`${place.name} is off your walk`);
  } else {
    stops.set((list) => [...list, place]);
    toast(`${place.name} is on your walk`);
  }
};

export const addStops = (places) =>
  stops.set((list) => [...list, ...places.filter((place) => !hasStop(list, place))]);

export const resetOrder = (cityKey) => ownOrder.set((keys) => keys.filter((key) => key !== cityKey));

// Moves one stop and keeps the whole order as it is on screen
export const moveStop = (order, from, to) => {
  const moved = [...order];
  moved.splice(to, 0, ...moved.splice(from, 1));
  const cityKey = cityKeyOf(order[0]);
  stops.set((list) => [...list.filter((stop) => cityKeyOf(stop) !== cityKey), ...moved]);
  ownOrder.set((keys) => [...new Set([...keys, cityKey])]);
};
