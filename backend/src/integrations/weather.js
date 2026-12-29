import { getJson } from "./http.js";

// Groups of WMO weather codes, as used by Open-Meteo
const SKIES = [
  { codes: [0, 1], sky: "clear", label: "Clear" },
  { codes: [2], sky: "clear", label: "Some cloud" },
  { codes: [3], sky: "cloud", label: "Cloudy" },
  { codes: [45, 48], sky: "fog", label: "Foggy" },
  { codes: [51, 53, 55, 56, 57], sky: "rain", label: "Drizzle" },
  { codes: [61, 63, 65, 66, 67, 80, 81, 82], sky: "rain", label: "Raining" },
  { codes: [71, 73, 75, 77, 85, 86], sky: "snow", label: "Snowing" },
  { codes: [95, 96, 99], sky: "rain", label: "Thunderstorm" },
];

// "2026-12-29T07:14" is already local time, so only the clock part matters
const minutesOf = (local) => {
  const [hours, minutes] = local.slice(11, 16).split(":").map(Number);
  return hours * 60 + minutes;
};

export const fetchWeather = async ({ lat, lng }) => {
  const query = new URLSearchParams({
    latitude: lat,
    longitude: lng,
    current: "temperature_2m,weather_code",
    daily: "sunrise,sunset",
    timezone: "auto",
    forecast_days: 1,
  });
  const { current, daily } = await getJson(`https://api.open-meteo.com/v1/forecast?${query}`);
  const { sky, label } = SKIES.find(({ codes }) => codes.includes(current.weather_code)) || SKIES[0];
  return {
    temperature: Math.round(current.temperature_2m),
    sky,
    label,
    sunrise: minutesOf(daily.sunrise[0]),
    sunset: minutesOf(daily.sunset[0]),
  };
};
