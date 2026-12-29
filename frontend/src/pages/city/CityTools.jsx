import { useState } from "react";
import { Icon } from "#/components/Icon.jsx";
import { distanceLabel, findMe, metres } from "#/lib/geo.js";
import { KIND_KEYS, KINDS } from "#/lib/kinds.js";
import { toast } from "#/lib/toast.js";
import { SearchBox } from "./SearchBox.jsx";

const TOO_FAR = 60_000;

const Toggle = ({ pressed, onClick, children, className }) => (
  <button type="button" className={className} aria-pressed={pressed} onClick={onClick}>
    {children}
  </button>
);

const KindTabs = ({ kind, counts, total, onPick }) => (
  <div className="kind-tabs" role="group" aria-label="Kind of place">
    <Toggle className="chip" pressed={!kind} onClick={() => onPick("")}>
      Everything <small>{total}</small>
    </Toggle>
    {KIND_KEYS.filter((key) => counts[key] || key === kind).map((key) => (
      <Toggle
        key={key}
        className="chip"
        pressed={kind === key}
        onClick={() => onPick(kind === key ? "" : key)}
      >
        {KINDS[key].label} <small>{counts[key] || 0}</small>
      </Toggle>
    ))}
  </div>
);

const SortPicker = ({ city, sort, onSort, onFindMe }) => {
  const [busy, setBusy] = useState(false);

  const sortFromMe = async () => {
    setBusy(true);
    try {
      const me = await findMe();
      const away = metres(me, city);
      if (away > TOO_FAR) throw new Error(`You are ${distanceLabel(away)} from ${city.name} right now.`);
      onFindMe(me);
      onSort("me");
    } catch (error) {
      toast(error.message, "bad");
    }
    setBusy(false);
  };

  const pick = ({ target: { value } }) => {
    if (value === "me") sortFromMe();
    else onSort(value === "best" ? "" : value);
  };

  return (
    <select id="sort" aria-label="Order" value={sort} disabled={busy} onChange={pick}>
      <option value="best">Best first</option>
      <option value="me">{busy ? "Finding you" : "Nearest me"}</option>
      <option value="near">Nearest the centre</option>
      <option value="name">A to Z</option>
    </select>
  );
};

export const CityTools = ({ city, filters, found, live, onChange, onFindMe }) => {
  const { kind, q, openNow, local, sort, view } = filters;
  return (
    <div className="city-tools band">
      <KindTabs
        kind={kind}
        counts={found.counts}
        total={found.total}
        onPick={(key) => onChange({ kind: key })}
      />
      <div className="tool-row">
        <SearchBox
          value={q}
          placeholder={`Search in ${city.name}`}
          onChange={(text) => onChange({ q: text })}
        />
        <Toggle className="chip lamp" pressed={openNow} onClick={() => onChange({ open: !openNow && "1" })}>
          {live ? "Open now" : "Open then"}
        </Toggle>
        <Toggle className="chip lamp" pressed={local} onClick={() => onChange({ local: !local && "1" })}>
          Skip chains
        </Toggle>
        <SortPicker
          city={city}
          sort={sort}
          onSort={(value) => onChange({ sort: value })}
          onFindMe={onFindMe}
        />
        <div className="view-switch" role="group" aria-label="View">
          <Toggle className="chip" pressed={view === "street"} onClick={() => onChange({ view: "" })}>
            <Icon name="street" /> Street
          </Toggle>
          <Toggle className="chip" pressed={view === "map"} onClick={() => onChange({ view: "map" })}>
            <Icon name="map" /> Map
          </Toggle>
        </div>
      </div>
    </div>
  );
};
