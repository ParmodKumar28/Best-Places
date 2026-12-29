import { DAY_CODES } from "#/lib/time.js";

const EXAMPLE = "Mo-Fr 09:00-18:00; Sa 10:00-14:00; Su off";

const SameHours = ({ value, onChange }) => {
  const toggle = (day) =>
    onChange({ days: value.days.includes(day) ? value.days.filter((d) => d !== day) : [...value.days, day] });
  return (
    <>
      <div className="days">
        {DAY_CODES.map((day) => (
          <button
            key={day}
            type="button"
            className="chip"
            aria-pressed={value.days.includes(day)}
            onClick={() => toggle(day)}
          >
            {day}
          </button>
        ))}
      </div>
      <div className="times">
        <input
          id="opens"
          type="time"
          aria-label="Opens"
          value={value.from}
          onChange={(e) => onChange({ from: e.target.value })}
        />
        to
        <input
          id="closes"
          type="time"
          aria-label="Closes"
          value={value.to}
          onChange={(e) => onChange({ to: e.target.value })}
        />
      </div>
    </>
  );
};

const WrittenHours = ({ value, onChange }) => (
  <>
    <input
      id="hours-text"
      className="written-hours"
      aria-label="Hours by day"
      maxLength="200"
      placeholder={EXAMPLE}
      value={value.text}
      onChange={(event) => onChange({ text: event.target.value })}
    />
    <small>Write it like this: {EXAMPLE}</small>
  </>
);

export const HoursField = ({ value, onChange }) => {
  const update = (changes) => onChange({ ...value, ...changes });
  return (
    <fieldset>
      <legend>When is it open?</legend>
      <select
        id="hours-mode"
        aria-label="Hours"
        value={value.mode}
        onChange={(e) => update({ mode: e.target.value })}
      >
        <option value="simple">Same hours on the days I pick</option>
        <option value="text">Different hours on different days</option>
        <option value="none">I don’t know</option>
      </select>
      {value.mode === "simple" && <SameHours value={value} onChange={update} />}
      {value.mode === "text" && <WrittenHours value={value} onChange={update} />}
    </fieldset>
  );
};
