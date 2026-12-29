import { useState } from "react";
import { buildHours, simpleHours } from "#/lib/hours.js";
import { DAY_CODES } from "#/lib/time.js";

const newLook = () => Math.random().toString(36).slice(2, 10);

const TEXT_FIELDS = ["name", "category", "address", "description", "phone", "website"];

const blankForm = (city) => ({
  name: "",
  category: "food",
  address: "",
  description: "",
  phone: "",
  website: "",
  city,
  pin: null,
  hours: { mode: "simple", days: DAY_CODES, from: "10:00", to: "20:00", text: "" },
  keptPhotos: [],
  newPhotos: [],
  look: newLook(),
});

const readHours = (text = "") => {
  const blank = blankForm().hours;
  const simple = simpleHours(text);
  if (simple) return { ...blank, ...simple, text };
  return { ...blank, mode: text ? "text" : "none", text };
};

const formFrom = (place, city) => ({
  ...blankForm(city),
  ...Object.fromEntries(TEXT_FIELDS.map((key) => [key, place[key] || ""])),
  pin: place.location,
  hours: readHours(place.openingHours),
  keptPhotos: place.images,
  look: place.look || place._id,
});

const hoursText = ({ mode, text, ...simple }) => ({ simple: buildHours(simple), text, none: "" })[mode];

const problemWith = ({ city, pin, hours }) => {
  if (!city) return "Choose the city first";
  if (!pin) return "Click the map to show where it is";
  if (hours.mode === "simple" && !(hours.from && hours.to))
    return "Fill in both the opening and closing time";
  return "";
};

const toFormData = (form) => {
  const data = new FormData();
  TEXT_FIELDS.forEach((key) => data.append(key, form[key]));
  data.append("cityId", form.city._id);
  data.append("look", form.look);
  data.append("location", JSON.stringify({ lat: form.pin.lat, lng: form.pin.lng }));
  data.append("openingHours", hoursText(form.hours));
  data.append("keepImages", JSON.stringify(form.keptPhotos));
  form.newPhotos.forEach((photo) => data.append("images", photo));
  return data;
};

export const usePlaceForm = (place, city) => {
  const [form, setForm] = useState(() => (place ? formFrom(place, city) : blankForm(city)));
  const change = (changes) => setForm((previous) => ({ ...previous, ...changes }));
  return {
    form,
    change,
    repaint: () => change({ look: newLook() }),
    problem: () => problemWith(form),
    toFormData: () => toFormData(form),
  };
};
