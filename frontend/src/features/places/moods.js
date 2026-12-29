import { status } from "#/lib/hours.js";
import { minutesOf } from "#/lib/time.js";

const isOpenAt = (place, day, time) =>
  status(place.openingHours, { day, minutes: minutesOf(time) }).state === "open";
const isKind = (place, ...kinds) => kinds.includes(place.category);

// Ready-made ideas for people who don't know what they are looking for yet
export const MOODS = {
  breakfast: {
    label: "Breakfast",
    hint: "Open by 8:30 today",
    kind: "sweets",
    test: (place, day) => isKind(place, "cafe", "sweets", "food") && isOpenAt(place, day, "08:30"),
  },
  pages: {
    label: "Coffee and a book",
    hint: "Cafés and bookshops",
    kind: "books",
    test: (place) => isKind(place, "cafe", "books") && !place.isChain,
  },
  gifts: {
    label: "Gifts to take home",
    hint: "Crafts, books and jewellery",
    kind: "crafts",
    test: (place) => isKind(place, "crafts", "books", "jewellery") && !place.isChain,
  },
  dress: {
    label: "Something to wear",
    hint: "Local clothes and jewellery",
    kind: "clothes",
    test: (place) => isKind(place, "clothes", "jewellery") && !place.isChain,
  },
  late: {
    label: "Up late",
    hint: "Still open at 11 tonight",
    kind: "food",
    test: (place, day) => isOpenAt(place, day, "23:00"),
  },
};

const ENOUGH = 3;

export const moodsFor = (places, day) =>
  Object.entries(MOODS).filter(
    ([, mood]) => places.filter((place) => mood.test(place, day)).length >= ENOUGH,
  );
