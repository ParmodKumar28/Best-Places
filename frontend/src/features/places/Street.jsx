import { Link, useViewTransitionState } from "react-router-dom";
import { Rating } from "#/components/Rating.jsx";
import { PlaceFront } from "#/components/street/Shopfront.jsx";
import { skyClass } from "#/components/street/Sky.jsx";
import { useReveal } from "#/hooks/useReveal.js";
import { status } from "#/lib/hours.js";
import { describeKind } from "#/lib/kinds.js";
import "./Street.css";

export const Street = ({ phase, weather, children }) => (
  <ul className={`street ${skyClass(phase, weather)}`}>{children}</ul>
);

// action: a button to show in the corner, such as "add to my walk"
export const StreetCard = ({ place, time, night, note, action }) => {
  const ref = useReveal();
  const path = `/place/${place._id}`;
  const isOpening = useViewTransitionState(path);
  const { state, label } = status(place.openingHours, time);
  return (
    <li className="lot" ref={ref}>
      <Link to={path} state={{ place }} viewTransition>
        <div className="front" style={isOpening ? { viewTransitionName: "front" } : undefined}>
          <PlaceFront place={place} state={state} night={night} />
        </div>
        <div className="caption">
          <h3>{place.name}</h3>
          <p>{[describeKind(place), note].filter(Boolean).join(" · ")}</p>
          <p className={`state ${state}`}>{label}</p>
          <Rating place={place} />
        </div>
      </Link>
      {action}
    </li>
  );
};

export const EmptyLot = ({ to }) => (
  <li className="lot">
    <Link to={to} viewTransition>
      <div className="front">
        <svg className="shopfront" viewBox="0 0 200 250" aria-hidden="true">
          <path d="M44 180v70M156 180v70" stroke="#7a4a2a" strokeWidth="8" />
          <path d="M22 118h156v62H22z" fill="#fff" stroke="#2b1236" strokeWidth="4" />
          <text className="lot-sign" textAnchor="middle">
            <tspan x="100" y="146">
              Your favourite
            </tspan>
            <tspan x="100" y="168">
              goes here
            </tspan>
          </text>
          <path
            d="M8 250q4-22 10-26 2 14 0 26zM22 250q0-16 8-22 2 12-2 22zM172 250q2-20 10-26 4 14 0 26zM186 250q2-12 8-16 0 8-2 16z"
            fill="#5c9e3a"
          />
        </svg>
      </div>
      <div className="caption">
        <h3>Add a place</h3>
        <p>Know a good one we missed?</p>
      </div>
    </Link>
  </li>
);
