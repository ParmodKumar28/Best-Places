import { useNavigate } from "react-router-dom";
import { Kerb } from "#/components/street/Kerb.jsx";
import { Shopfront } from "#/components/street/Shopfront.jsx";
import { Sky } from "#/components/street/Sky.jsx";
import { cityPath } from "#/features/cities/cities.api.js";
import { CitySearch } from "#/features/cities/CitySearch.jsx";
import { useNow } from "#/hooks/useNow.js";
import { localTime, phaseAt } from "#/lib/time.js";
import { PARADE } from "./content.js";

// The row is drawn twice, so it can roll past without a gap
const Parade = ({ night }) => (
  <div className="parade" aria-hidden="true">
    <div className="belt">
      {[...PARADE, ...PARADE].map(({ name, kind }, i) => {
        const state = night && i % 5 === 1 ? "closed" : "open";
        return <Shopfront key={i} id={`row-${name}`} name={name} kind={kind} state={state} night={night} />;
      })}
    </div>
  </div>
);

export const Hero = () => {
  const navigate = useNavigate();
  const phase = phaseAt(localTime(useNow()).minutes);
  return (
    <Sky phase={phase} className="hero">
      <div className="band">
        <h1>New city? Start on the right street.</h1>
        <p>
          Pick where you are and walk past its shops, cafés, sweet counters and markets. See what’s open
          before you go.
        </p>
        <CitySearch
          id="home-city"
          placeholder="Which city are you in?"
          nearby
          onPick={(city) => navigate(cityPath(city), { viewTransition: true })}
        />
      </div>
      <Parade night={phase === "night"} />
      <Kerb busy traffic />
    </Sky>
  );
};
