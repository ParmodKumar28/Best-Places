import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Message } from "#/components/Message.jsx";
import { cityIdFrom, loadCity } from "#/features/cities/cities.api.js";
import { rememberCity } from "#/features/cities/recentCities.js";
import { useCityTime } from "#/features/cities/useCityTime.js";
import { filterPlaces } from "#/features/places/filterPlaces.js";
import { SurpriseModal } from "#/features/places/SurpriseModal.jsx";
import { WalkButton } from "#/features/walk/WalkButton.jsx";
import { useLoad } from "#/hooks/useLoad.js";
import { useTitle } from "#/hooks/useTitle.js";
import { BuildingStreet } from "./BuildingStreet.jsx";
import { CityHeader } from "./CityHeader.jsx";
import { CityMap } from "./CityMap.jsx";
import { CityStreet } from "./CityStreet.jsx";
import { CityTools } from "./CityTools.jsx";
import { MoodPicker } from "./MoodPicker.jsx";
import { NothingHere } from "./NothingHere.jsx";
import { useFilters } from "./useFilters.js";
import "./City.css";

const City = ({ city, places }) => {
  const { filters, change, clear } = useFilters();
  const [minutes, setMinutes] = useState(null); // null follows the real clock
  const [me, setMe] = useState(null);
  const [surprise, setSurprise] = useState(false);
  const cityTime = useCityTime(city, minutes);
  const { day, minutes: shownMinutes } = cityTime.time;

  const found = useMemo(
    () => filterPlaces(places, filters, { day, minutes: shownMinutes }, { centre: city, me }),
    [places, filters, day, shownMinutes, city, me],
  );
  const addPath = `/add?city=${city._id}`;
  const View = filters.view === "map" ? CityMap : CityStreet;

  return (
    <>
      <CityHeader
        city={city}
        places={places}
        cityTime={cityTime}
        onTime={setMinutes}
        onSurprise={() => setSurprise(true)}
      />
      <MoodPicker places={places} day={day} active={filters.mood} onPick={(mood) => change({ mood })} />
      <CityTools
        city={city}
        filters={filters}
        found={found}
        live={cityTime.live}
        onChange={change}
        onFindMe={setMe}
      />
      {found.list.length ? (
        <View
          key={JSON.stringify(filters)}
          city={city}
          places={found.list}
          cityTime={cityTime}
          measureFrom={{ near: city, me }[filters.sort]}
          sort={filters.sort}
          addPath={addPath}
        />
      ) : (
        <NothingHere city={city} isEmpty={!places.length} addPath={addPath} onClear={clear} />
      )}
      {surprise && (
        <SurpriseModal
          places={found.list.length ? found.list : places}
          time={cityTime.time}
          phase={cityTime.phase}
          renderAction={(place) => <WalkButton place={place} full />}
          onClose={() => setSurprise(false)}
        />
      )}
    </>
  );
};

export const CityPage = () => {
  const { slug } = useParams();
  const id = cityIdFrom(slug);
  const { data, error, retry } = useLoad(loadCity, id);
  useTitle(data?.city.name);

  useEffect(() => {
    if (data) rememberCity(data.city);
  }, [data]);

  if (error || !id) {
    return (
      <Message
        title="We couldn’t reach this city"
        text={error || "That city link is not complete."}
        retry={id && retry}
      >
        <Link to="/">Pick another city</Link>
      </Message>
    );
  }
  if (!data) return <BuildingStreet slug={slug} />;
  return <City key={id} city={data.city} places={data.places} />;
};
