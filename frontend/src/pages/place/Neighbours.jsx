import { loadCity } from "#/features/cities/cities.api.js";
import { Street, StreetCard } from "#/features/places/Street.jsx";
import { WalkButton } from "#/features/walk/WalkButton.jsx";
import { useLoad } from "#/hooks/useLoad.js";
import { byDistanceFrom, distanceLabel, metres } from "#/lib/geo.js";

const COUNT = 5;

const nearestTo = (place, places) =>
  places
    .filter((other) => other._id !== place._id && other.location)
    .sort(byDistanceFrom(place.location))
    .slice(0, COUNT);

export const Neighbours = ({ place, cityTime }) => {
  const { data } = useLoad(loadCity, place.location && place.cityId);
  if (!data) return null;
  const neighbours = nearestTo(place, data.places);
  if (!neighbours.length) return null;
  const { time, phase, night, weather } = cityTime;
  return (
    <section className="neighbours">
      <h2 className="band">Next door</h2>
      <Street phase={phase} weather={weather?.sky}>
        {neighbours.map((other) => (
          <StreetCard
            key={other._id}
            place={other}
            time={time}
            night={night}
            note={distanceLabel(metres(place.location, other.location))}
            action={<WalkButton place={other} />}
          />
        ))}
      </Street>
    </section>
  );
};
