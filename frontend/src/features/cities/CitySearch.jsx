import { useState } from "react";
import { Icon } from "#/components/Icon.jsx";
import { findMe } from "#/lib/geo.js";
import { cityAround } from "./cities.api.js";
import { useCitySearch } from "./useCitySearch.js";
import "./CitySearch.css";

const whereIs = ({ name, region, country }) =>
  [region !== name && region, country].filter(Boolean).join(", ");

const NearMe = ({ onFound, onError }) => {
  const [busy, setBusy] = useState(false);
  const locate = async () => {
    setBusy(true);
    try {
      onFound(await cityAround(await findMe()));
    } catch (error) {
      onError(error.message);
    }
    setBusy(false);
  };
  return (
    <button type="button" className="near-me" onClick={locate} disabled={busy} aria-label="Near me">
      <Icon name="pin" /> <span>{busy ? "Finding you" : "Near me"}</span>
    </button>
  );
};

export const CitySearch = ({ id, onPick, placeholder = "Type a city", value = "", nearby = false }) => {
  const search = useCitySearch(value, onPick);
  const { results } = search;
  const [active, setActive] = useState(0);
  const open = results.length > 0;
  const highlighted = Math.min(active, results.length - 1);

  const move = (step) => setActive((highlighted + step + results.length) % results.length);
  const onKeyDown = (event) => {
    const actions = {
      Enter: () => (open ? search.pick(results[highlighted]) : search.pickFirstWhenReady()),
      ArrowDown: () => open && move(1),
      ArrowUp: () => open && move(-1),
      Escape: search.close,
    };
    if (!actions[event.key]) return;
    event.preventDefault();
    actions[event.key]();
  };

  return (
    <div className="city-search">
      <div className="field">
        <Icon name="search" />
        <input
          id={id}
          value={search.text}
          placeholder={placeholder}
          autoComplete="off"
          role="combobox"
          aria-label="City"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-activedescendant={open ? `${id}-${highlighted}` : undefined}
          onChange={(event) => {
            setActive(0);
            search.type(event.target.value);
          }}
          onKeyDown={onKeyDown}
          onBlur={search.close}
        />
        {nearby && <NearMe onFound={search.pick} onError={search.setNote} />}
      </div>
      <ul id={`${id}-list`} role="listbox" aria-label="Cities" hidden={!open}>
        {results.map((city, i) => (
          <li
            key={city._id}
            id={`${id}-${i}`}
            role="option"
            aria-selected={i === highlighted}
            onMouseEnter={() => setActive(i)}
            onMouseDown={(event) => {
              event.preventDefault(); // keep the focus in the box
              search.pick(city);
            }}
          >
            <b>{city.name}</b> <span>{whereIs(city)}</span>
          </li>
        ))}
      </ul>
      {search.note && (
        <p className="note" role="alert">
          {search.note}
        </p>
      )}
    </div>
  );
};
