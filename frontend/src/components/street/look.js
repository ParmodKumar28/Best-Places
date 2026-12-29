// Turns an id into a shopfront's look, so a place always gets the same one

const PAINT = [
  { wall: "#f2a39b", trim: "#fbe3d6", board: "#7a1f3d", letters: "#ffe9b8", accent: "#e5325e" },
  { wall: "#8fd0c6", trim: "#e9f7f1", board: "#0a5c58", letters: "#fff3c9", accent: "#0c8f88" },
  { wall: "#f7cf6b", trim: "#fff1cc", board: "#2b1236", letters: "#ffd75e", accent: "#d9482b" },
  { wall: "#c9b3e6", trim: "#f0e8fb", board: "#4b2a7b", letters: "#ffe3ef", accent: "#6b3fa8" },
  { wall: "#9cc8ea", trim: "#e8f4fd", board: "#123f6d", letters: "#ffffff", accent: "#1f6fb5" },
  { wall: "#e08a5f", trim: "#ffe1cc", board: "#5c2413", letters: "#ffe8cf", accent: "#0c8f88" },
  { wall: "#b5d98f", trim: "#f0f9de", board: "#245226", letters: "#fff6cf", accent: "#2f7a39" },
  { wall: "#f6ead9", trim: "#ffffff", board: "#b3213f", letters: "#ffffff", accent: "#b3213f" },
];

// width: how wide a typical letter is, compared with the font size
const LETTERING = [
  { fontFamily: "Shrikhand, serif", width: 0.56 },
  { fontFamily: "Bungee, sans-serif", width: 0.7 },
  { fontFamily: "'Oleo Script', cursive", width: 0.5 },
  { fontFamily: "'Rozha One', serif", width: 0.56 },
];

const HEIGHTS = [172, 184, 212, 224, 234];
const TWO_STOREYS = 200;
const GROUND = 250;
const SIGN_WIDTH = 160;

const hash = (text) => {
  let h = 2166136261;
  for (const char of String(text)) h = Math.imul(h ^ char.codePointAt(0), 16777619);
  h ^= h >>> 13;
  h = Math.imul(h, 1540483477);
  return (h ^ (h >>> 15)) >>> 0;
};

// The same colour at night, leaning towards the dark of the sky
const NIGHT = [30, 14, 66];
const dim = (hex) => {
  const channels = NIGHT.map((night, i) => {
    const day = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
    return Math.round(day * 0.64 + night * 0.36)
      .toString(16)
      .padStart(2, "0");
  });
  return `#${channels.join("")}`;
};

export const getLook = (id, night) => {
  const seed = hash(id);
  const paint = PAINT[seed % PAINT.length];
  const height = HEIGHTS[(seed >>> 7) % HEIGHTS.length];
  const windowsAt = (seed >>> 11) % 2 ? [38, 100, 162] : [56, 144];
  return {
    ...paint,
    ...(night && { wall: dim(paint.wall), trim: dim(paint.trim) }),
    lettering: LETTERING[(seed >>> 4) % LETTERING.length],
    height,
    top: GROUND - height,
    roof: (seed >>> 14) % 4,
    windows:
      height > TWO_STOREYS ? windowsAt.map((x, i) => ({ x, home: (seed >>> (17 + i)) % 2 === 1 })) : [],
  };
};

// Letters from scripts such as Chinese or Japanese are about twice as wide
const isWide = (char) => char.codePointAt(0) > 0x2e80;
const measure = (text) => [...text].reduce((total, char) => total + (isWide(char) ? 1.9 : 1), 0);

const shorten = (text) => {
  if (measure(text) <= 34) return text;
  const limit = [...text].some(isWide) ? 16 : 32;
  return `${[...text].slice(0, limit).join("").trim()}…`;
};

// Splits a long name into the two most even lines
const splitName = (name) => {
  const text = shorten(name.trim());
  const words = text.split(/\s+/);
  if (measure(text) <= 15 || words.length < 2) return [text];
  const options = words
    .slice(1)
    .map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")]);
  const widest = (lines) => Math.max(...lines.map(measure));
  return options.reduce((best, lines) => (widest(lines) < widest(best) ? lines : best));
};

export const getSign = (name, lettering) => {
  const lines = splitName(name);
  const largest = lines.length > 1 ? 15.5 : 23;
  const size = Math.min(largest, SIGN_WIDTH / (Math.max(...lines.map(measure)) * lettering.width));
  const firstLine = lines.length > 1 ? 118.5 : 120 + size * 0.34;
  return { size, lines: lines.map((text, i) => ({ text, y: firstLine + i * 13.5 })) };
};
