import { lazy, Suspense } from "react";

const MapView = lazy(() => import("./MapView.jsx").then((module) => ({ default: module.MapView })));

// The map library is large, so it is only downloaded when a map is shown
export const LazyMap = (props) => (
  <Suspense fallback={<p className="map-box map-note">Unfolding the map</p>}>
    <MapView {...props} />
  </Suspense>
);
