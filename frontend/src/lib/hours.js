// Reads the common forms of OpenStreetMap opening hours, such as
// "Mo-Fr 09:00-18:00; Sa 10:00-14:00; Su off". Anything unusual gives null, so the
// site says "Hours not listed" or shows the original text instead of guessing.
import { clock, DAY, DAY_CODES, DAY_NAMES } from "./time.js";

const RULE = /^((?:Mo|Tu|We|Th|Fr|Sa|Su|PH|SH)[A-Za-z,-]*)?:?\s*(.*)$/;
const HOLIDAYS = ["PH", "SH"];

const readDays = (text) => {
  const days = [];
  for (const part of text.split(",")) {
    if (HOLIDAYS.includes(part)) continue;
    const [from, to = from] = part.split("-").map((code) => DAY_CODES.indexOf(code));
    if (from < 0 || to < 0) return null;
    for (let day = from; ; day = (day + 1) % 7) {
      days.push(day);
      if (day === to) break;
    }
  }
  return days;
};

const readRange = (text) => {
  const match = text.match(/^(\d{1,2}):(\d{2})-(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const [startHour, startMinute, endHour, endMinute] = match.slice(1).map(Number);
  if (startHour > 24 || endHour > 26 || startMinute > 59 || endMinute > 59) return null;
  const start = startHour * 60 + startMinute;
  const end = endHour * 60 + endMinute;
  return [start, end <= start ? end + DAY : end]; // closing after midnight
};

const readTimes = (text) => {
  if (/^(off|closed)$/i.test(text)) return [];
  const ranges = text.split(",").map(readRange);
  return ranges.includes(null) ? null : ranges;
};

const readWeek = (text) => {
  if (/^24\/7$/.test(text.trim())) return DAY_CODES.map(() => [[0, DAY]]);

  const week = DAY_CODES.map(() => []);
  let found = false;
  // Rules are split by ";" or by a comma that follows a time: "Mo 10:00-12:00, Tu ..."
  for (const part of text.split(/;|(?<=\d\d:\d\d),\s*(?=[A-Z])/)) {
    const rule = part.trim().replace(/\s*([,-])\s*/g, "$1");
    if (!rule) continue;
    const [, dayText, timeText] = rule.match(RULE);
    const days = dayText ? readDays(dayText) : [0, 1, 2, 3, 4, 5, 6];
    const times = readTimes(timeText);
    if (!days || !times) return null;
    for (const day of days) week[day] = times;
    if (days.length) found = true;
  }
  return found ? week : null;
};

const weeks = new Map(); // the same text is read many times while a street is on screen

// A week as seven lists of [start, end], Monday first
export const parseHours = (text) => {
  if (!text) return null;
  if (!weeks.has(text)) weeks.set(text, readWeek(text));
  return weeks.get(text);
};

const isAllDay = (ranges) => ranges[0]?.[0] === 0 && ranges[0]?.[1] === DAY;

const nextOpening = (week, day, minutes) => {
  for (let ahead = 0; ahead <= 7; ahead++) {
    const on = (day + ahead) % 7;
    const starts = week[on].map(([start]) => start).filter((start) => ahead > 0 || start > minutes);
    if (!starts.length) continue;
    const when = ["", "tomorrow "][ahead] ?? `${DAY_NAMES[on]} `;
    return `Opens ${when}${clock(Math.min(...starts))}`;
  }
  return "Closed";
};

// state is "open", "closed" or "unknown"; label is ready to show
export const status = (text, { day, minutes }) => {
  const week = parseHours(text);
  if (!week) return { state: "unknown", label: text ? "Check the hours" : "Hours not listed" };
  if (week.every(isAllDay)) return { state: "open", label: "Open 24 hours" };

  const today = week[day].find(([start, end]) => minutes >= start && minutes < end);
  const sinceYesterday = week[(day + 6) % 7].find(([, end]) => minutes < end - DAY);
  const current = today || sinceYesterday;
  if (current) return { state: "open", label: `Open until ${clock(current[1])}` };
  return { state: "closed", label: nextOpening(week, day, minutes) };
};

const describeRanges = (ranges) => {
  if (!ranges.length) return "Closed";
  return ranges.map((range) => (isAllDay([range]) ? "All day" : range.map(clock).join(" to "))).join(", ");
};

export const weekTable = (text) =>
  parseHours(text)?.map((ranges, day) => ({ day: DAY_NAMES[day], hours: describeRanges(ranges) }));

// For the form: turn picked days and times into text, and simple text back into them

export const buildHours = ({ days, from, to }) => {
  if (!days.length) return "";
  return `${DAY_CODES.filter((code) => days.includes(code)).join(",")} ${from}-${to}`;
};

export const simpleHours = (text) => {
  const week = parseHours(text);
  const openDays = week?.filter((ranges) => ranges.length) || [];
  const [first] = openDays;
  const sameEveryDay = first?.length === 1 && openDays.every((ranges) => String(ranges) === String(first));
  if (!sameEveryDay || isAllDay(first)) return null;
  return {
    days: DAY_CODES.filter((_, day) => week[day].length),
    from: clock(first[0][0]),
    to: clock(first[0][1]),
  };
};
