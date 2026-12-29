import { Kerb } from "#/components/street/Kerb.jsx";
import { Sky } from "#/components/street/Sky.jsx";

const PLOTS = [46, 83, 70, 57, 94, 81, 68, 55, 92];

// Shown while a city loads for the first time
export const BuildingStreet = ({ slug }) => (
  <Sky phase="dawn" className="city-header building">
    <div className="band">
      <h1>{slug.replace(/-\d+$/, "").replace(/-/g, " ")}</h1>
      <p role="status">Putting up the street. The first visit to a city can take up to half a minute.</p>
    </div>
    <div className="plots" aria-hidden="true">
      {PLOTS.map((height, i) => (
        <i key={i} style={{ height: `${height}%`, animationDelay: `${i * 0.16}s` }} />
      ))}
    </div>
    <Kerb busy />
  </Sky>
);
