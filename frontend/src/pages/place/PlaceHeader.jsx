import { Link } from "react-router-dom";
import { Icon } from "#/components/Icon.jsx";
import { Rating } from "#/components/Rating.jsx";
import { Kerb } from "#/components/street/Kerb.jsx";
import { PlaceFront } from "#/components/street/Shopfront.jsx";
import { Sky } from "#/components/street/Sky.jsx";
import { cityPath } from "#/features/cities/cities.api.js";
import { WalkButton } from "#/features/walk/WalkButton.jsx";
import { directionsUrl } from "#/lib/geo.js";
import { status } from "#/lib/hours.js";
import { describeKind } from "#/lib/kinds.js";
import { shareLink } from "#/lib/share.js";

export const PlaceHeader = ({ place, city, cityTime }) => {
  const { time, phase, night, weather } = cityTime;
  const { state, label } = status(place.openingHours, time);
  return (
    <Sky phase={phase} weather={weather?.sky} className="place-header">
      <div className="band">
        <div className="place-front" style={{ viewTransitionName: "front" }}>
          <PlaceFront place={place} state={state} night={night} />
        </div>
        <div className="words">
          {city && (
            <Link to={cityPath(city)} className="back" viewTransition>
              <Icon name="back" /> {city.name}
            </Link>
          )}
          <h1>{place.name}</h1>
          {place.localName && <p className="local-name">{place.localName}</p>}
          <p>{[describeKind(place), place.address].filter(Boolean).join(" · ")}</p>
          <p className="place-state">
            <b className={state}>{label}</b> <Rating place={place} />
          </p>
          <div className="actions">
            <WalkButton place={place} full />
            {place.location && (
              <a className="btn light" href={directionsUrl([place])} target="_blank" rel="noreferrer">
                <Icon name="pin" /> Directions
              </a>
            )}
            <button
              type="button"
              className="btn light"
              onClick={() => shareLink(place.name, `${location.origin}/place/${place._id}`)}
            >
              <Icon name="share" /> Share
            </button>
          </div>
        </div>
      </div>
      <Kerb busy weather={weather?.sky} />
    </Sky>
  );
};
