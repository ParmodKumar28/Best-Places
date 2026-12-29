import { clock } from "#/lib/time.js";
import "./TimeSlider.css";

const STEP = 10;

export const TimeSlider = ({ id, minutes, onChange, children }) => (
  <div className="time-slider">
    <output htmlFor={id}>{clock(minutes)}</output>
    <input
      id={id}
      type="range"
      min="0"
      max={1440 - STEP}
      step={STEP}
      value={minutes}
      aria-label="Time of day"
      aria-valuetext={clock(minutes)}
      onChange={(event) => onChange(Number(event.target.value))}
    />
    {children}
  </div>
);
