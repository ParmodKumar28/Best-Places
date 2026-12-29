import { createStore } from "#/lib/createStore.js";

const MAX = 3;

export const recentCities = createStore([], "recentCities");

export const rememberCity = ({ _id, name, country, timezone }) =>
  recentCities.set((list) =>
    [{ _id, name, country, timezone }, ...list.filter((c) => c._id !== _id)].slice(0, MAX),
  );
