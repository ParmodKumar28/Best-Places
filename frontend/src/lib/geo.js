const EARTH_DIAMETER = 12_742_000;
const radians = (degrees) => (degrees * Math.PI) / 180;

// Straight-line distance between two { lat, lng } points
export const metres = (a, b) => {
  const h =
    Math.sin(radians(b.lat - a.lat) / 2) ** 2 +
    Math.cos(radians(a.lat)) * Math.cos(radians(b.lat)) * Math.sin(radians(b.lng - a.lng) / 2) ** 2;
  return EARTH_DIAMETER * Math.asin(Math.sqrt(h));
};

export const distanceLabel = (m) =>
  m < 950 ? `${Math.max(10, Math.round(m / 10) * 10)} m` : `${(m / 1000).toFixed(1)} km`;

// Places without a position go last
export const byDistanceFrom = (from) => {
  const distance = (place) => (place.location ? metres(from, place.location) : Number.MAX_VALUE);
  return (a, b) => distance(a) - distance(b);
};

const toText = ({ location }) => `${location.lat},${location.lng}`;

export const directionsUrl = (stops) => {
  const url = new URL("https://www.google.com/maps/dir/?api=1&travelmode=walking");
  url.searchParams.set("destination", toText(stops.at(-1)));
  if (stops.length > 1) url.searchParams.set("origin", toText(stops[0]));
  if (stops.length > 2) url.searchParams.set("waypoints", stops.slice(1, -1).map(toText).join("|"));
  return url.href;
};

export const findMe = () =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error("This browser cannot share your location."));
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ lat: coords.latitude, lng: coords.longitude }),
      () => reject(new Error("Location is turned off for this site.")),
      { timeout: 10_000, maximumAge: 60_000 },
    );
  });
