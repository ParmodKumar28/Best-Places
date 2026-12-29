import { useEffect, useRef, useState } from "react";
import { searchCities } from "./cities.api.js";

const TYPING_PAUSE = 250;

// Search-as-you-type. Pressing Enter before the answers arrive picks the first one.
export const useCitySearch = (initial, onPick) => {
  const [text, setText] = useState(initial);
  const [results, setResults] = useState([]);
  const [note, setNote] = useState("");
  const picked = useRef(initial);
  const enterPressed = useRef(false);

  const pick = (city) => {
    picked.current = city.name;
    enterPressed.current = false;
    setText(city.name);
    setResults([]);
    setNote("");
    onPick(city);
  };
  const latestPick = useRef(pick);
  useEffect(() => {
    latestPick.current = pick;
  });

  const query = text.trim();
  const waiting = query.length > 1 && query !== picked.current;

  useEffect(() => {
    if (!waiting) return setResults([]);
    let current = true;
    const search = async () => {
      try {
        const cities = await searchCities(query);
        if (!current) return;
        if (enterPressed.current && cities[0]) return latestPick.current(cities[0]);
        setResults(cities);
        if (!cities.length)
          setNote(`No city called “${query}”. Check the spelling, or try a bigger town nearby.`);
      } catch (error) {
        if (current) setNote(error.message);
      }
      enterPressed.current = false;
    };
    const timer = setTimeout(search, TYPING_PAUSE);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [query, waiting]);

  const type = (value) => {
    picked.current = "";
    enterPressed.current = false;
    setNote("");
    setText(value);
  };
  const pickFirstWhenReady = () => {
    enterPressed.current = waiting;
  };

  return { text, type, results, note, setNote, pick, pickFirstWhenReady, close: () => setResults([]) };
};
