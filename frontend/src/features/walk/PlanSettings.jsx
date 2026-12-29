import { DAY_NAMES } from "#/lib/time.js";

const STAYS = [15, 30, 45, 60, 90];

// value: { day, start: "10:00", stay }
export const PlanSettings = ({ value, today, onChange }) => {
  const set = (key) => (event) => onChange({ ...value, [key]: event.target.value });
  const nameDay = (day) => (day === today ? "today" : DAY_NAMES[day]);
  return (
    <div className="plan-settings">
      <label htmlFor="plan-start">
        Start at
        <input id="plan-start" type="time" value={value.start} required onChange={set("start")} />
      </label>
      <label htmlFor="plan-day">
        on
        <select
          id="plan-day"
          value={value.day}
          onChange={(e) => onChange({ ...value, day: Number(e.target.value) })}
        >
          {DAY_NAMES.map((_, i) => (today + i) % 7).map((day) => (
            <option key={day} value={day}>
              {nameDay(day)}
            </option>
          ))}
        </select>
      </label>
      <label htmlFor="plan-stay">
        and stay
        <select
          id="plan-stay"
          value={value.stay}
          onChange={(e) => onChange({ ...value, stay: Number(e.target.value) })}
        >
          {STAYS.map((minutes) => (
            <option key={minutes} value={minutes}>
              {minutes} minutes at each
            </option>
          ))}
        </select>
      </label>
    </div>
  );
};
