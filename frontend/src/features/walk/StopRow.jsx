import { Link } from "react-router-dom";
import { Icon } from "#/components/Icon.jsx";
import { PlaceFront } from "#/components/street/Shopfront.jsx";
import { distanceLabel } from "#/lib/geo.js";
import { describeKind } from "#/lib/kinds.js";
import { clock, phaseAt } from "#/lib/time.js";

const warningFor = ({ state, label }) => {
  if (state === "closed") return `Shut when you arrive. ${label}.`;
  if (state === "unknown") return `${label}. Check before you go.`;
  return label;
};

const Controls = ({ name, isFirst, isLast, onMove, onRemove }) => (
  <div className="stop-controls">
    <button type="button" aria-label={`Move ${name} earlier`} disabled={isFirst} onClick={() => onMove(-1)}>
      <Icon name="up" />
    </button>
    <button type="button" aria-label={`Move ${name} later`} disabled={isLast} onClick={() => onMove(1)}>
      <Icon name="down" />
    </button>
    <button type="button" aria-label={`Remove ${name} from your walk`} onClick={onRemove}>
      <Icon name="close" />
    </button>
  </div>
);

export const StopRow = ({ stop, number, isLast, editable, onMove, onRemove }) => {
  const { place, arrive, walking, distance, state } = stop;
  const phase = phaseAt(arrive % 1440);
  return (
    <li className={`stop ${state}`}>
      {number > 1 && (
        <p className="leg-note">
          {Math.max(1, walking)} min walk · {distanceLabel(distance)}
        </p>
      )}
      <div className="stop-row">
        <div className="stop-time">
          <time>{clock(arrive)}</time>
          <span className="stop-number">{number}</span>
        </div>
        <Link to={`/place/${place._id}`} state={{ place }} viewTransition>
          <span className={`stop-front ${phase}`}>
            <PlaceFront place={place} state={state} night={phase === "night"} />
          </span>
          <span>
            <b>{place.name}</b>
            <small>{describeKind(place)}</small>
            <span className={`stop-state ${state}`}>{warningFor(stop)}</span>
          </span>
        </Link>
        {editable && (
          <Controls
            name={place.name}
            isFirst={number === 1}
            isLast={isLast}
            onMove={onMove}
            onRemove={onRemove}
          />
        )}
      </div>
    </li>
  );
};
