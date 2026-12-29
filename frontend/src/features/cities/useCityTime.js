import { useLoad } from "#/hooks/useLoad.js";
import { useNow } from "#/hooks/useNow.js";
import { localTime, phaseAt } from "#/lib/time.js";
import { loadWeather } from "./cities.api.js";

// The local day, time, sky and weather in a city. Give `minutes` to look at another
// time today; the weather is left out then, because it is only known for now.
export const useCityTime = (city, minutes = null) => {
  const now = useNow();
  const { data: weather } = useLoad(loadWeather, city?._id);
  const actual = localTime(now, city?.timezone);
  const live = minutes === null;
  const time = live ? actual : { day: actual.day, minutes };
  const phase = phaseAt(time.minutes, weather || undefined);
  return { time, live, phase, night: phase === "night", weather: live ? weather : null };
};
