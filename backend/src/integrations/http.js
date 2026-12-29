import { env } from "../config/env.js";

// Identifies the app to the free services it uses. Set APP_CONTACT to a site URL
// before going live: OpenStreetMap asks apps to say how they can be reached.
const USER_AGENT = env.contact ? `city-places-app/1.0 (${env.contact})` : "city-places-app/1.0";

export const getJson = async (url, { timeout = 10000, signal, ...options } = {}) => {
  const res = await fetch(url, {
    ...options,
    headers: { "User-Agent": USER_AGENT, ...options.headers },
    signal: AbortSignal.any([AbortSignal.timeout(timeout), signal].filter(Boolean)),
  });
  if (!res.ok) throw new Error(`${new URL(url).host} answered ${res.status}`);
  return res.json();
};
