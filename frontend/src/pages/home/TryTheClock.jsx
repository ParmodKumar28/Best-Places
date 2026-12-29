import { useState } from "react";
import { Kerb } from "#/components/street/Kerb.jsx";
import { Shopfront } from "#/components/street/Shopfront.jsx";
import { Sky } from "#/components/street/Sky.jsx";
import { TimeSlider } from "#/components/TimeSlider.jsx";
import { status } from "#/lib/hours.js";
import { phaseAt } from "#/lib/time.js";
import { CLOCK_STREET } from "./content.js";

export const TryTheClock = () => {
  const [minutes, setMinutes] = useState(20 * 60 + 30);
  const phase = phaseAt(minutes);
  const shops = CLOCK_STREET.map((shop) => ({ ...shop, ...status(shop.hours, { day: 0, minutes }) }));
  const openCount = shops.filter((shop) => shop.state === "open").length;

  return (
    <section className="clock-demo">
      <div className="band">
        <h2>If the lights are on, it’s open</h2>
        <p>
          Every place is drawn as its own shopfront. A lit window means come in, a shutter means come back
          later. Slide the clock to see the street wake up and close.
        </p>
        <TimeSlider id="demo-clock" minutes={minutes} onChange={setMinutes}>
          <b>
            {openCount} of {shops.length} open
          </b>
        </TimeSlider>
      </div>
      <Sky phase={phase} className="demo">
        <div className="shop-row">
          {shops.map(({ name, kind, state }) => (
            <Shopfront
              key={name}
              id={`demo-${name}`}
              name={name}
              kind={kind}
              state={state}
              night={phase === "night"}
            />
          ))}
        </div>
        <Kerb />
      </Sky>
    </section>
  );
};
