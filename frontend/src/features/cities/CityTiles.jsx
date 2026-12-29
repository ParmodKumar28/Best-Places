import { Link } from "react-router-dom";
import { Sky } from "#/components/street/Sky.jsx";
import { useNow } from "#/hooks/useNow.js";
import { clock, localTime, phaseAt } from "#/lib/time.js";
import { cityPath } from "./cities.api.js";
import "./CityTiles.css";

export const CityTiles = ({ cities }) => {
  const now = useNow();
  return (
    <ul className="city-tiles">
      {cities.map((city) => {
        const { minutes } = localTime(now, city.timezone);
        return (
          <li key={city._id}>
            <Link to={cityPath(city)} viewTransition>
              <Sky phase={phaseAt(minutes)} className="city-tile">
                <h3>{city.name}</h3>
                <p>
                  {city.country} · {clock(minutes)}
                </p>
              </Sky>
            </Link>
          </li>
        );
      })}
    </ul>
  );
};
