export const KINDS = {
  food: { label: "Food", one: "Restaurant", color: "#d9482b" },
  cafe: { label: "Cafés", one: "Café", color: "#8a4b2a" },
  sweets: { label: "Sweets & bakes", one: "Sweets and bakes", color: "#e5325e" },
  clothes: { label: "Clothes", one: "Clothes", color: "#6b3fa8" },
  jewellery: { label: "Jewellery", one: "Jewellery", color: "#b07d00" },
  books: { label: "Books", one: "Books", color: "#1f6fb5" },
  crafts: { label: "Crafts & gifts", one: "Crafts and gifts", color: "#0c8f88" },
  market: { label: "Markets", one: "Market", color: "#2f7a39" },
  more: { label: "More", one: "Shop", color: "#6a5573" },
};

export const KIND_KEYS = Object.keys(KINDS);

export const describeKind = (place) => place.detail || KINDS[place.category].one;
