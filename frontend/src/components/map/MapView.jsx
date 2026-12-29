import { useEffect, useRef, useState } from "react";
import { AttributionControl, LngLatBounds, Map as MapLibre, Marker, NavigationControl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { dotLayer, dotsData, EMPTY, lineData, lngLat, routeLayer, STYLE_URL } from "./layers.js";
import "./MapView.css";

const createMap = (container, { center, zoom, picking }) => {
  const map = new MapLibre({
    container,
    style: STYLE_URL,
    center: [center.lng, center.lat],
    zoom,
    attributionControl: false,
    cooperativeGestures: !picking, // so scrolling the page does not get stuck in the map
  });
  map.addControl(new AttributionControl({ compact: true }));
  map.addControl(new NavigationControl({ showCompass: false }), "top-right");
  return map;
};

const numberMarker = (number) => {
  const element = document.createElement("span");
  element.className = "stop-number";
  element.textContent = number;
  return element;
};

// places: dots, with one selected. route: numbered stops joined in order.
// pin: a single pin, which can be moved when onPin is given.
export const MapView = ({
  center,
  zoom = 13,
  places,
  selected,
  onSelect,
  route,
  pin,
  onPin,
  label = "Map",
}) => {
  const box = useRef(null);
  const latest = useRef({});
  const [map, setMap] = useState(null);
  const [failed, setFailed] = useState(false);

  // Map events are attached once, so they read the newest props from here
  useEffect(() => {
    latest.current = { places, onSelect, onPin };
  });

  useEffect(() => {
    let created;
    try {
      created = createMap(box.current, { center, zoom, picking: Boolean(onPin) });
    } catch {
      setFailed(true); // no WebGL on this device
      return;
    }
    created.on("load", () => {
      created.addSource("route", { type: "geojson", data: EMPTY });
      created.addSource("places", { type: "geojson", data: EMPTY });
      created.addLayer(routeLayer);
      created.addLayer(dotLayer);
      setMap(created);
    });
    created.on("click", ({ lngLat: { lat, lng } }) => latest.current.onPin?.({ lat, lng }));
    created.on("click", "places", ({ features }) => {
      const { places: current, onSelect: select } = latest.current;
      select?.(current.find((place) => place._id === features[0].properties.id));
    });
    created.on("mouseenter", "places", () => (created.getCanvas().style.cursor = "pointer"));
    created.on("mouseleave", "places", () => (created.getCanvas().style.cursor = ""));
    return () => {
      setMap(null);
      created.remove();
    };
    // The map is created once; the effects below keep it up to date
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    map?.getSource("places").setData(dotsData(places || [], selected?._id));
  }, [map, places, selected]);

  useEffect(() => {
    if (map && selected) map.easeTo({ center: lngLat(selected), duration: 500 });
  }, [map, selected]);

  useEffect(() => {
    if (!map || !route?.length) return;
    const points = route.map(lngLat);
    map.getSource("route").setData(lineData(points));
    const bounds = points.reduce((box, point) => box.extend(point), new LngLatBounds(points[0], points[0]));
    map.fitBounds(bounds, { padding: 60, maxZoom: 16, duration: 0 });
    const markers = points.map((point, i) =>
      new Marker({ element: numberMarker(i + 1) }).setLngLat(point).addTo(map),
    );
    return () => markers.forEach((marker) => marker.remove());
  }, [map, route]);

  const { lat, lng } = pin || {};
  const movable = Boolean(onPin);
  useEffect(() => {
    if (!map || lat === undefined) return;
    const marker = new Marker({ color: "#e5325e", draggable: movable }).setLngLat([lng, lat]).addTo(map);
    marker.on("dragend", () => {
      const moved = marker.getLngLat();
      latest.current.onPin?.({ lat: moved.lat, lng: moved.lng });
    });
    return () => marker.remove();
  }, [map, lat, lng, movable]);

  if (failed) {
    return <p className="map-box map-note">This browser cannot draw the map. Everything else still works.</p>;
  }
  return <div className="map-box" ref={box} role="region" aria-label={label} />;
};
