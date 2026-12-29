import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Message } from "#/components/Message.jsx";
import { loadPlaces } from "#/features/places/places.api.js";
import { PlanSettings } from "#/features/walk/PlanSettings.jsx";
import { addStops, cityKeyOf, planSettings, stops, useOwnOrder } from "#/features/walk/walk.store.js";
import { WalkPlan } from "#/features/walk/WalkPlan.jsx";
import { useLoad } from "#/hooks/useLoad.js";
import { useTitle } from "#/hooks/useTitle.js";
import { localTime } from "#/lib/time.js";
import { toast } from "#/lib/toast.js";

const PickACity = () => (
  <Link to="/" className="btn primary" viewTransition>
    Pick a city
  </Link>
);

const CityWalk = ({ cityKey, places, settings }) => (
  <WalkPlan places={places} settings={settings} keepOrder={useOwnOrder(cityKey)} editable />
);

const MyWalk = ({ today }) => {
  const saved = stops.use();
  const { start, stay } = planSettings.use();
  const [day, setDay] = useState(today);
  const settings = { day, start, stay };
  const cities = useMemo(() => Object.entries(Object.groupBy(saved, cityKeyOf)), [saved]);

  if (!saved.length) {
    return (
      <Message
        title="Your walk is empty"
        text="Tap the plus on any shopfront. We’ll plan the order, so each place is open when you get there."
      >
        <PickACity />
      </Message>
    );
  }

  const change = ({ day: newDay, ...rest }) => {
    setDay(newDay);
    planSettings.set({ start: rest.start, stay: rest.stay });
  };

  return (
    <div className="band page">
      <h1>My walk</h1>
      <p>
        Saved on this device. We pick the order that finds the most doors open, then the shortest way round.
      </p>
      <PlanSettings value={settings} today={today} onChange={change} />
      {cities.map(([cityKey, places]) => (
        <CityWalk key={cityKey} cityKey={cityKey} places={places} settings={settings} />
      ))}
    </div>
  );
};

const readSettings = (params, today) => {
  const day = Number(params.get("day") ?? today);
  return {
    day: Number.isInteger(day) && day >= 0 && day < 7 ? day : today,
    start: /^\d\d:\d\d$/.test(params.get("start")) ? params.get("start") : "10:00",
    stay: Math.min(240, Math.max(5, Number(params.get("stay")) || 30)),
  };
};

const SharedWalk = ({ ids, params, today }) => {
  const { data: places, error, retry } = useLoad(loadPlaces, ids);
  const [settings, setSettings] = useState(() => readSettings(params, today));
  if (error) return <Message title="We couldn’t open this walk" text={error} retry={retry} />;
  if (!places) return <Message text="Finding the way" />;

  const walkable = places.filter((place) => place.location);
  if (!walkable.length) {
    return (
      <Message title="This walk has no stops left" text="The places on it are no longer here.">
        <PickACity />
      </Message>
    );
  }
  const keep = () => {
    addStops(walkable);
    toast("Added to your own walk");
  };
  return (
    <div className="band page">
      <h1>A walk for you</h1>
      <p>Someone put this together. Change the time to suit your day.</p>
      <PlanSettings value={settings} today={today} onChange={setSettings} />
      <WalkPlan places={walkable} settings={settings} keepOrder />
      <button type="button" className="btn primary" onClick={keep}>
        Keep it as my walk
      </button>
    </div>
  );
};

export const WalkPage = () => {
  const [params] = useSearchParams();
  const today = localTime(new Date()).day;
  const ids = params.get("stops");
  useTitle(ids ? "A shared walk" : "My walk");
  return ids ? <SharedWalk key={ids} ids={ids} params={params} today={today} /> : <MyWalk today={today} />;
};
