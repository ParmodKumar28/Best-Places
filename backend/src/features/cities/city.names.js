// Cities people still call by an older name, which the search service does not know
export const OLD_NAMES = {
  gurgaon: "Gurugram",
  bangalore: "Bengaluru",
  bombay: "Mumbai",
  madras: "Chennai",
  calcutta: "Kolkata",
  allahabad: "Prayagraj",
  mysore: "Mysuru",
  poona: "Pune",
};

export const currentName = (name) => OLD_NAMES[name.trim().toLowerCase()] || name;

export const namesOf = (name) => [
  // A village that shares a city's old name should not get that city's shops
  ...(OLD_NAMES[name.toLowerCase()] ? [] : [name]),
  ...Object.keys(OLD_NAMES).filter((old) => OLD_NAMES[old] === name),
];
