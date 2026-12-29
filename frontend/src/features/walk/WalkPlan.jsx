import { useMemo } from "react";
import { Icon } from "#/components/Icon.jsx";
import { LazyMap } from "#/components/map/LazyMap.jsx";
import { directionsUrl, distanceLabel } from "#/lib/geo.js";
import { shareLink } from "#/lib/share.js";
import { clock, minutesOf } from "#/lib/time.js";
import { bestOrder, schedule } from "./plan.js";
import { StopRow } from "./StopRow.jsx";
import { cityKeyOf, moveStop, removeStop, resetOrder } from "./walk.store.js";
import "./WalkPlan.css";

const MAX_IN_GOOGLE = 11; // its links take a start, an end and nine stops between

const summaryOf = (plan, stay) => {
  if (plan.length === 1) return "One stop. Add another to make it a walk.";
  const length = plan.reduce((total, stop) => total + stop.distance, 0);
  return `${plan.length} stops, about ${distanceLabel(length * 1.3)} on foot, done by ${clock(plan.at(-1).arrive + stay)}`;
};

const ShutNotice = ({ count, keepsOrder, onFix }) => {
  if (!count) return null;
  const places = count === 1 ? "One place is" : `${count} places are`;
  return (
    <p className="notice">
      {places} shut when you get there.{" "}
      {keepsOrder ? (
        <button type="button" className="text-btn" onClick={onFix}>
          Find a better order
        </button>
      ) : (
        "Try another start time or day."
      )}
    </p>
  );
};

// settings: { day, start: "10:00", stay }. keepOrder: use the stops exactly as given.
export const WalkPlan = ({ places, settings, keepOrder = false, editable = false }) => {
  const { day, start, stay } = settings;
  const { order, plan } = useMemo(() => {
    const timing = { day, stay, start: minutesOf(start || "10:00") };
    const order = keepOrder ? places : bestOrder(places, timing);
    return { order, plan: schedule(order, timing) };
  }, [places, day, start, stay, keepOrder]);

  const city = places[0].city;
  const cityKey = cityKeyOf(places[0]);
  const share = () => {
    const query = new URLSearchParams({ stops: order.map((place) => place._id), start, stay, day });
    shareLink(`A walk in ${city}`, `${location.origin}/walk?${query}`);
  };

  return (
    <section className="walk-plan">
      <div>
        <h2>{city}</h2>
        <p>{summaryOf(plan, stay)}</p>
        <ShutNotice
          count={plan.filter((stop) => stop.state === "closed").length}
          keepsOrder={keepOrder && editable}
          onFix={() => resetOrder(cityKey)}
        />
        <ol>
          {plan.map((stop, i) => (
            <StopRow
              key={stop.place._id}
              stop={stop}
              number={i + 1}
              isLast={i === plan.length - 1}
              editable={editable}
              onMove={(by) => moveStop(order, i, i + by)}
              onRemove={() => removeStop(stop.place._id)}
            />
          ))}
        </ol>
        <div className="actions">
          <a
            className="btn primary"
            href={directionsUrl(order.slice(0, MAX_IN_GOOGLE))}
            target="_blank"
            rel="noreferrer"
          >
            <Icon name="walk" /> Start in Google Maps
          </a>
          <button type="button" className="btn quiet" onClick={share}>
            <Icon name="share" /> Share this walk
          </button>
        </div>
        {order.length > MAX_IN_GOOGLE && (
          <p className="small">
            Google Maps takes {MAX_IN_GOOGLE} stops at a time, so this opens the first {MAX_IN_GOOGLE}.
          </p>
        )}
      </div>
      <LazyMap center={order[0].location} route={order} label={`The walk in ${city}`} />
    </section>
  );
};
