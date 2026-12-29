import { Link, useLocation, useParams } from "react-router-dom";
import { LazyMap } from "#/components/map/LazyMap.jsx";
import { Message } from "#/components/Message.jsx";
import { forgetCity } from "#/features/cities/cities.api.js";
import { useCityTime } from "#/features/cities/useCityTime.js";
import { PhotoGallery } from "#/features/places/PhotoGallery.jsx";
import { loadPlace } from "#/features/places/places.api.js";
import { Reviews } from "#/features/reviews/Reviews.jsx";
import { useLoad } from "#/hooks/useLoad.js";
import { useTitle } from "#/hooks/useTitle.js";
import { Neighbours } from "./Neighbours.jsx";
import { OwnerActions } from "./OwnerActions.jsx";
import { PlaceHeader } from "./PlaceHeader.jsx";
import { PlaceInfo } from "./PlaceInfo.jsx";
import "./Place.css";

export const PlacePage = () => {
  const { id } = useParams();
  const passed = useLocation().state?.place; // lets the page open before the details arrive
  const { data, error, setData } = useLoad(loadPlace, id);
  const place = data?.place || (passed?._id === id ? passed : null);
  const cityTime = useCityTime(data?.city);
  useTitle(place?.name);

  if (error) {
    return (
      <Message title="We couldn’t open this place" text={error}>
        <Link to="/">Back to the start</Link>
      </Message>
    );
  }
  if (!place) return <Message text="Opening the door" />;

  const updateReviews = ({ reviews, ...rating }) => {
    setData({ ...data, reviews, place: { ...data.place, ...rating } });
    forgetCity(place.cityId); // its list shows the rating too
  };

  return (
    <>
      <PlaceHeader place={place} city={data?.city} cityTime={cityTime} />
      <div className="band place-body">
        <div>
          {data && <PhotoGallery key={id} place={place} onChange={setData} />}
          <PlaceInfo place={place} today={cityTime.time.day} />
          <OwnerActions place={place} />
        </div>
        {place.location ? (
          <LazyMap
            key={id}
            center={place.location}
            pin={place.location}
            zoom={15.5}
            label={`Map showing ${place.name}`}
          />
        ) : (
          <p className="map-box map-note">Nobody has pinned this place on the map yet.</p>
        )}
      </div>
      {data && (
        <>
          <div className="band">
            <Reviews key={id} place={place} reviews={data.reviews} onChange={updateReviews} />
          </div>
          <Neighbours place={place} cityTime={cityTime} />
        </>
      )}
    </>
  );
};
