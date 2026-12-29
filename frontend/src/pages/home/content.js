// Made-up shops for the drawings on the home page

export const PARADE = [
  ["Marigold Sweets", "sweets"],
  ["Corner Books", "books"],
  ["Thread & Needle", "clothes"],
  ["Blue Kettle", "cafe"],
  ["Moonstone", "jewellery"],
  ["Station Kitchen", "food"],
  ["The Clay Room", "crafts"],
  ["Morning Market", "market"],
  ["Silk Lane", "clothes"],
  ["Copper Pot", "food"],
].map(([name, kind]) => ({ name, kind }));

export const CLOCK_STREET = [
  { name: "Sunrise Bakery", kind: "sweets", hours: "05:30-13:00" },
  { name: "Blue Kettle", kind: "cafe", hours: "08:00-18:00" },
  { name: "Corner Books", kind: "books", hours: "10:00-19:00" },
  { name: "Silk Lane", kind: "clothes", hours: "11:00-21:00" },
  { name: "Night Owl Noodles", kind: "food", hours: "18:00-02:00" },
];

export const SAMPLE_WALK = [
  { name: "Blue Kettle", kind: "cafe", time: "09:30", note: "Opened at 8" },
  { name: "The Clay Room", kind: "crafts", time: "10:20", note: "8 min walk" },
  { name: "Silk Lane", kind: "clothes", time: "11:05", note: "Just opened" },
  { name: "Copper Pot", kind: "food", time: "12:30", note: "In time for lunch" },
];

export const SUGGESTED_CITIES = [
  { _id: 1269515, name: "Jaipur", country: "India", timezone: "Asia/Kolkata" },
  { _id: 745044, name: "Istanbul", country: "Türkiye", timezone: "Europe/Istanbul" },
  { _id: 2267057, name: "Lisbon", country: "Portugal", timezone: "Europe/Lisbon" },
  { _id: 1857910, name: "Kyoto", country: "Japan", timezone: "Asia/Tokyo" },
  { _id: 2542997, name: "Marrakesh", country: "Morocco", timezone: "Africa/Casablanca" },
  { _id: 3530597, name: "Mexico City", country: "Mexico", timezone: "America/Mexico_City" },
];
