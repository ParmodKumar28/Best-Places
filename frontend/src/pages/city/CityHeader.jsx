import { Icon } from "#/components/Icon.jsx";
import { Kerb } from "#/components/street/Kerb.jsx";
import { Sky } from "#/components/street/Sky.jsx";
import { TimeSlider } from "#/components/TimeSlider.jsx";
import { countOpen } from "#/features/places/filterPlaces.js";
import { timeWords } from "#/lib/time.js";

const whereIs = ({ name, region, country }) =>
  [region !== name && region, country].filter(Boolean).join(", ");

const Facts = ({ places, cityTime }) => {
  const { time, live, weather } = cityTime;
  const { open, listed } = countOpen(places, time);
  return (
    <p className="facts">
      <span>
        <Icon name="clock" /> {timeWords(time.minutes)}
      </span>
      {weather && (
        <span>
          {weather.temperature}°C, {weather.label.toLowerCase()}
        </span>
      )}
      <span>
        <Icon name="street" /> {places.length} places
      </span>
      {listed > 0 && (
        <span className="lamp">
          {open} open {live ? "now" : "then"}, of {listed} that list hours
        </span>
      )}
    </p>
  );
};

export const CityHeader = ({ city, places, cityTime, onTime, onSurprise }) => {
  const { time, live, phase, weather } = cityTime;
  return (
    <Sky phase={phase} weather={weather?.sky} className="city-header">
      <div className="band">
        <h1>{city.name}</h1>
        <p>{whereIs(city)}</p>
        <Facts places={places} cityTime={cityTime} />
        {places.length > 0 && (
          <div className="city-actions">
            <div className="time-panel">
              <p>
                <b>See the street at another time</b>
                {!live && (
                  <button type="button" className="text-btn" onClick={() => onTime(null)}>
                    Back to now
                  </button>
                )}
              </p>
              <TimeSlider id="city-clock" minutes={time.minutes} onChange={onTime} />
            </div>
            <button type="button" className="btn light" onClick={onSurprise}>
              <Icon name="dice" /> Surprise me
            </button>
          </div>
        )}
      </div>
      <Kerb busy traffic weather={weather?.sky} />
    </Sky>
  );
};
