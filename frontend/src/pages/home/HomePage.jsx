import { CityTiles } from "#/features/cities/CityTiles.jsx";
import { recentCities } from "#/features/cities/recentCities.js";
import { useTitle } from "#/hooks/useTitle.js";
import { SUGGESTED_CITIES } from "./content.js";
import { Hero } from "./Hero.jsx";
import { Invite } from "./Invite.jsx";
import { TryTheClock } from "./TryTheClock.jsx";
import { WalkTeaser } from "./WalkTeaser.jsx";
import "./Home.css";

export const HomePage = () => {
  useTitle();
  const recent = recentCities.use();
  return (
    <>
      <Hero />
      <section className="band home-cities">
        {recent.length > 0 && (
          <>
            <h2>Pick up where you left off</h2>
            <CityTiles cities={recent} />
          </>
        )}
        <h2>Somewhere to start</h2>
        <p>The sky on each one shows what time of day it is there now.</p>
        <CityTiles cities={SUGGESTED_CITIES} />
      </section>
      <TryTheClock />
      <WalkTeaser />
      <Invite />
    </>
  );
};
