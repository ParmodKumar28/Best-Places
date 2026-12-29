import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "#/components/Icon.jsx";
import { LazyMap } from "#/components/map/LazyMap.jsx";
import { Rating } from "#/components/Rating.jsx";
import { PlaceFront } from "#/components/street/Shopfront.jsx";
import { WalkButton } from "#/features/walk/WalkButton.jsx";
import { status } from "#/lib/hours.js";
import { describeKind, KINDS } from "#/lib/kinds.js";

const MapList = ({ places, time, selected, onSelect }) => {
  const list = useRef(null);
  useEffect(() => {
    list.current.querySelector("[aria-current=true]")?.scrollIntoView({ block: "nearest" });
  }, [selected]);
  return (
    <ul className="map-list" ref={list}>
      {places.map((place) => {
        const { state, label } = status(place.openingHours, time);
        return (
          <li key={place._id}>
            <button type="button" aria-current={place._id === selected?._id} onClick={() => onSelect(place)}>
              <i style={{ background: KINDS[place.category].color }} />
              <span>
                <b>{place.name}</b>
                <small>
                  {describeKind(place)} · <span className={state}>{label}</span>
                </small>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
};

const MapCard = ({ place, cityTime, onClose }) => {
  const { time, phase, night } = cityTime;
  const { state, label } = status(place.openingHours, time);
  return (
    <div className="map-card">
      <button type="button" className="round-btn" aria-label="Close" onClick={onClose}>
        <Icon name="close" />
      </button>
      <Link to={`/place/${place._id}`} state={{ place }} viewTransition>
        <div className={`front ${phase}`}>
          <PlaceFront place={place} state={state} night={night} />
        </div>
        <div>
          <h3>{place.name}</h3>
          <p>{describeKind(place)}</p>
          <p>{label}</p>
          <Rating place={place} />
        </div>
      </Link>
      <WalkButton place={place} full />
    </div>
  );
};

export const CityMap = ({ city, places, cityTime }) => {
  const [selected, setSelected] = useState(null);
  const onMap = useMemo(() => places.filter((place) => place.location), [places]);
  return (
    <div className="city-map">
      <MapList places={onMap} time={cityTime.time} selected={selected} onSelect={setSelected} />
      <LazyMap
        center={city}
        places={onMap}
        selected={selected}
        onSelect={setSelected}
        label={`Map of ${onMap.length} places in ${city.name}`}
      />
      {selected && <MapCard place={selected} cityTime={cityTime} onClose={() => setSelected(null)} />}
    </div>
  );
};
