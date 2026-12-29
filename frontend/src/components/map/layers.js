import { KINDS } from "#/lib/kinds.js";

export const STYLE_URL = "https://tiles.openfreemap.org/styles/positron";
export const EMPTY = { type: "FeatureCollection", features: [] };

export const lngLat = ({ location }) => [location.lng, location.lat];

const whenSelected = (yes, no) => ["case", ["get", "selected"], yes, no];

export const routeLayer = {
  id: "route",
  type: "line",
  source: "route",
  layout: { "line-cap": "round", "line-join": "round" },
  paint: { "line-color": "#e5325e", "line-width": 4, "line-dasharray": [0.2, 1.8] },
};

export const dotLayer = {
  id: "places",
  type: "circle",
  source: "places",
  paint: {
    "circle-color": ["get", "color"],
    "circle-radius": ["interpolate", ["linear"], ["zoom"], 11, whenSelected(9, 4), 16, whenSelected(15, 10)],
    "circle-stroke-color": whenSelected("#2b1236", "#ffffff"),
    "circle-stroke-width": whenSelected(3, 1.5),
  },
};

export const dotsData = (places, selectedId) => ({
  type: "FeatureCollection",
  features: places.map((place) => ({
    type: "Feature",
    geometry: { type: "Point", coordinates: lngLat(place) },
    properties: { id: place._id, color: KINDS[place.category].color, selected: place._id === selectedId },
  })),
});

export const lineData = (coordinates) => ({
  type: "Feature",
  properties: {},
  geometry: { type: "LineString", coordinates },
});
