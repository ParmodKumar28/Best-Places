import { useId } from "react";
import { Weather } from "./Weather.jsx";
import "./Sky.css";

const STARS = [
  [6, 18],
  [14, 40],
  [22, 12],
  [31, 30],
  [43, 9],
  [52, 26],
  [61, 14],
  [68, 38],
  [83, 10],
  [91, 32],
  [96, 16],
  [37, 48],
  [76, 52],
];

const ROOFTOPS =
  "M0 150V96h26V82h34v-8q0-18 20-22v-8h2v8q20 4 20 22v8h20v26h22V62h8V50h30v12h8v34h30V84q0-20 24-24 24 4 24 24v-8h28V46l12-18 12 18v50h26v-20h48v20h20V70h10q0-24 28-30v-9h2v9q28 6 28 30h10v32h24V88h30V72h26v24h28v54z";

const CLOUD = "M20 46a16 16 0 0 1 2-32 26 26 0 0 1 46-6 22 22 0 0 1 36 8 15 15 0 0 1 24 8 11 11 0 0 1 6 22z";

const Skyline = ({ fill, offset, back }) => {
  const id = useId();
  return (
    <svg className={back ? "skyline back" : "skyline"}>
      <defs>
        <pattern id={id} width="620" height="150" patternUnits="userSpaceOnUse" x={offset}>
          <path fill={fill} d="M0 112h620v38H0z" />
          <path fill={fill} d={ROOFTOPS} />
        </pattern>
      </defs>
      <rect width="100%" height="150" fill={`url(#${id})`} />
    </svg>
  );
};

const Stars = () =>
  STARS.map(([left, top], i) => (
    <i
      key={i}
      className="star"
      style={{ left: `${left}%`, top: `${top}%`, animationDelay: `${i * 0.37}s` }}
    />
  ));

const SunOrMoon = ({ night }) => (
  <svg className="orb" viewBox="0 0 100 100" fill="currentColor">
    {night ? <path d="M62 8a43 43 0 1 0 30 58A36 36 0 0 1 62 8z" /> : <circle cx="50" cy="50" r="42" />}
  </svg>
);

const Clouds = () =>
  [0, 1, 2].map((i) => (
    <svg key={i} className={`cloud c${i}`} viewBox="0 0 160 50">
      <path d={CLOUD} fill="#fff" />
    </svg>
  ));

const isGrey = (weather) => Boolean(weather) && weather !== "clear";

// Colours for a time of day and weather. Give it to anything that uses the sky colours.
export const skyClass = (phase, weather) => (isGrey(weather) ? `${phase} overcast` : phase);

export const Sky = ({ phase, weather, className = "", children }) => {
  const night = phase === "night";
  const grey = isGrey(weather);
  return (
    <section className={`sky ${skyClass(phase, weather)} ${className}`}>
      <div className="heavens" aria-hidden="true">
        {night && !grey && <Stars />}
        <SunOrMoon night={night} />
        {(!night || grey) && <Clouds />}
        <Skyline fill="var(--far)" offset={-140} back />
        <Skyline fill="var(--near)" offset={60} />
        <Weather kind={weather} />
      </div>
      {children}
    </section>
  );
};
