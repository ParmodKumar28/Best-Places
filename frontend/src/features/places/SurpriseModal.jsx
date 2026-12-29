import { useState } from "react";
import { Link } from "react-router-dom";
import { Modal } from "#/components/Modal.jsx";
import { PlaceFront } from "#/components/street/Shopfront.jsx";
import { status } from "#/lib/hours.js";
import { describeKind } from "#/lib/kinds.js";
import "./SurpriseModal.css";

const PASSED = 12; // shopfronts that go by before the street stops

const pickRandom = (list) => list[Math.floor(Math.random() * list.length)];

const isOpen = (place, time) => status(place.openingHours, time).state === "open";

const createSpin = (places, time, previousId) => {
  const open = places.filter((place) => isOpen(place, time));
  const pool = open.length > 2 ? open : places;
  const fresh = pool.filter((place) => place._id !== previousId);
  const pick = pickRandom(fresh.length ? fresh : pool);
  const passing = [...Array(PASSED)].map(() => pickRandom(places));
  return { pick, reel: [...passing, pick, pickRandom(places), pickRandom(places)] };
};

const wantsLessMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// Rolls the street past and stops at a random place, an open one if it can
export const SurpriseModal = ({ places, time, phase, renderAction, onClose }) => {
  const [spin, setSpin] = useState(() => createSpin(places, time));
  const [turn, setTurn] = useState(0);
  const [stopped, setStopped] = useState(wantsLessMotion);
  const { pick, reel } = spin;

  const again = () => {
    setSpin(createSpin(places, time, pick._id));
    setTurn(turn + 1);
    setStopped(wantsLessMotion());
  };

  return (
    <Modal label="Surprise me" className="surprise" onClose={onClose}>
      <div className={`window ${phase}`}>
        <ul
          key={turn}
          style={{ "--passed": PASSED }}
          onAnimationEnd={(event) => event.target === event.currentTarget && setStopped(true)}
        >
          {reel.map((place, i) => (
            <li key={i} className={stopped && i === PASSED ? "winner" : ""}>
              <PlaceFront
                place={place}
                state={status(place.openingHours, time).state}
                night={phase === "night"}
              />
            </li>
          ))}
        </ul>
      </div>
      <div className="result" aria-live="polite">
        {stopped ? (
          <>
            <h2>{pick.name}</h2>
            <p>{[describeKind(pick), status(pick.openingHours, time).label].join(" · ")}</p>
          </>
        ) : (
          <h2>Walking past…</h2>
        )}
        <div className="actions">
          <Link to={`/place/${pick._id}`} state={{ place: pick }} className="btn primary" inert={!stopped}>
            Go in
          </Link>
          {stopped && renderAction(pick)}
          <button type="button" className="btn quiet" onClick={again} disabled={!stopped}>
            Keep walking
          </button>
        </div>
      </div>
    </Modal>
  );
};
