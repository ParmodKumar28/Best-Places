import { Icon } from "#/components/Icon.jsx";
import { hasStop, stops, toggleStop } from "./walk.store.js";

export const WalkButton = ({ place, full = false }) => {
  const saved = hasStop(stops.use(), place);
  const icon = <Icon name={saved ? "check" : "plus"} />;
  if (!place.location) return null; // it cannot be walked to

  if (full) {
    return (
      <button type="button" className={saved ? "btn saved" : "btn primary"} onClick={() => toggleStop(place)}>
        {icon} {saved ? "On your walk" : "Add to my walk"}
      </button>
    );
  }
  const label = saved ? `Remove ${place.name} from your walk` : `Add ${place.name} to your walk`;
  return (
    <button
      type="button"
      className={saved ? "round-btn saved" : "round-btn"}
      aria-label={label}
      onClick={() => toggleStop(place)}
    >
      {icon}
    </button>
  );
};
