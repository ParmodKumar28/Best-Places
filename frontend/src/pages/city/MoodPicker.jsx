import { Shopfront } from "#/components/street/Shopfront.jsx";
import { moodsFor } from "#/features/places/moods.js";

export const MoodPicker = ({ places, day, active, onPick }) => {
  const moods = moodsFor(places, day);
  if (!moods.length) return null;
  return (
    <section className="band moods">
      <h2>What are you after?</h2>
      <div className="mood-row">
        {moods.map(([key, { label, hint, kind }]) => (
          <button
            key={key}
            type="button"
            aria-pressed={active === key}
            onClick={() => onPick(active === key ? "" : key)}
          >
            <span className="mood-window">
              <Shopfront id={`mood-${key}`} name={label} kind={kind} state="open" />
            </span>
            <b>{label}</b>
            <small>{hint}</small>
          </button>
        ))}
      </div>
    </section>
  );
};
