import { useState } from "react";
import { EmptyLot, Street, StreetCard } from "#/features/places/Street.jsx";
import { WalkButton } from "#/features/walk/WalkButton.jsx";
import { distanceLabel, metres } from "#/lib/geo.js";

const PAGE_SIZE = 24;

export const CityStreet = ({ places, cityTime, measureFrom, sort, addPath }) => {
  const [shown, setShown] = useState(PAGE_SIZE);
  const { time, phase, night, weather } = cityTime;
  const left = places.length - shown;
  const noteFor = ({ location }) =>
    measureFrom && location ? distanceLabel(metres(measureFrom, location)) : "";

  return (
    <>
      <Street phase={phase} weather={weather?.sky}>
        {places.slice(0, shown).map((place) => (
          <StreetCard
            key={place._id}
            place={place}
            time={time}
            night={night}
            note={noteFor(place)}
            action={<WalkButton place={place} />}
          />
        ))}
        {left <= 0 && <EmptyLot to={addPath} />}
      </Street>
      <div className="band street-end">
        {left > 0 && (
          <button type="button" className="btn primary" onClick={() => setShown(shown + PAGE_SIZE)}>
            Keep walking <small>{left} more</small>
          </button>
        )}
        {sort === "best" && (
          <p>Best first means places with good reviews here, then well-documented local ones, then chains.</p>
        )}
      </div>
    </>
  );
};
