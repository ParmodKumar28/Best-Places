// Times are minutes past midnight, and days count from Monday = 0
export const DAY = 1440;
export const DAY_CODES = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
export const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const pad = (n) => String(n).padStart(2, "0");

export const clock = (minutes) => {
  const m = ((minutes % DAY) + DAY) % DAY;
  return `${pad(Math.floor(m / 60))}:${pad(Math.floor(m % 60))}`;
};

export const minutesOf = (text) => {
  const [hours, minutes] = text.split(":").map(Number);
  return hours * 60 + minutes;
};

// The day and time in a time zone, or on this device when none is given
export const localTime = (date, timeZone) => {
  const format = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const parts = Object.fromEntries(format.formatToParts(date).map((part) => [part.type, part.value]));
  return {
    day: DAY_CODES.indexOf(parts.weekday.slice(0, 2)),
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  };
};

const partOfDay = (hour) => {
  if (hour < 5) return "at night";
  if (hour < 12) return "in the morning";
  if (hour < 17) return "in the afternoon";
  if (hour < 21) return "in the evening";
  return "at night";
};

export const timeWords = (minutes) => {
  const hour = Math.floor(minutes / 60);
  return `${hour % 12 || 12}:${pad(minutes % 60)} ${partOfDay(hour)}`;
};

const TYPICAL_SUN = { sunrise: 6 * 60, sunset: 18 * 60 + 30 };

// Which sky to draw: night, dawn, day or dusk
export const phaseAt = (minutes, { sunrise, sunset } = TYPICAL_SUN) => {
  if (minutes < sunrise - 40 || minutes >= sunset + 50) return "night";
  if (minutes < sunrise + 60) return "dawn";
  if (minutes >= sunset - 60) return "dusk";
  return "day";
};
