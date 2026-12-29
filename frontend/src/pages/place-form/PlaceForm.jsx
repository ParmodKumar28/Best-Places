import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LazyMap } from "#/components/map/LazyMap.jsx";
import { Kerb } from "#/components/street/Kerb.jsx";
import { Shopfront } from "#/components/street/Shopfront.jsx";
import { Sky } from "#/components/street/Sky.jsx";
import { forgetCity } from "#/features/cities/cities.api.js";
import { CitySearch } from "#/features/cities/CitySearch.jsx";
import { savePlace } from "#/features/places/places.api.js";
import { KIND_KEYS, KINDS } from "#/lib/kinds.js";
import { toast } from "#/lib/toast.js";
import { HoursField } from "./HoursField.jsx";
import { PhotosField } from "./PhotosField.jsx";
import { usePlaceForm } from "./usePlaceForm.js";

const KindPicker = ({ value, onChange }) => (
  <fieldset className="kind-picker">
    <legend>What kind of place is it?</legend>
    {KIND_KEYS.map((key) => (
      <span key={key}>
        <input
          type="radio"
          name="category"
          id={`kind-${key}`}
          checked={value === key}
          onChange={() => onChange(key)}
        />
        <label htmlFor={`kind-${key}`}>{KINDS[key].label}</label>
      </span>
    ))}
  </fieldset>
);

const PositionField = ({ city, pin, onCity, onPin }) => (
  <>
    <label htmlFor="form-city">City</label>
    <CitySearch key={city?._id} id="form-city" value={city?.name} onPick={onCity} />
    {city && (
      <>
        <p className="label">
          {pin ? "Drag the pin if it’s not quite right" : "Click the map where it stands"}
        </p>
        <LazyMap
          key={city._id}
          center={pin || city}
          pin={pin}
          onPin={onPin}
          label="Choose the place’s position"
        />
      </>
    )}
  </>
);

const Preview = ({ form, onRepaint }) => (
  <aside>
    <Sky phase="day" className="preview">
      <div className="shop-row">
        <Shopfront id={form.look} name={form.name || "Your place"} kind={form.category} state="open" />
      </div>
      <Kerb />
    </Sky>
    <button type="button" className="btn quiet" onClick={onRepaint}>
      Repaint the shop
    </button>
  </aside>
);

// place: the one being edited, or nothing when adding
export const PlaceForm = ({ place, city: startCity }) => {
  const navigate = useNavigate();
  const { form, change, repaint, problem, toFormData } = usePlaceForm(place, startCity);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const text = (key) => ({
    id: key,
    value: form[key],
    onChange: (event) => change({ [key]: event.target.value }),
  });

  const submit = async (event) => {
    event.preventDefault();
    const message = problem();
    setError(message);
    if (message) return;
    setBusy(true);
    try {
      const saved = await savePlace(place?._id, toFormData());
      forgetCity(form.city._id);
      toast(place ? "Changes saved" : "Your place is on the street");
      navigate(`/place/${saved._id}`, { replace: true, viewTransition: true });
    } catch (failure) {
      setError(failure.message);
      setBusy(false);
    }
  };

  return (
    <div className="band page place-form">
      <form onSubmit={submit}>
        <h1>{place ? "Edit this place" : "Add a place"}</h1>
        <p>Watch it go up on the street as you type.</p>

        <label htmlFor="name">What’s it called?</label>
        <input {...text("name")} required maxLength="120" />
        <KindPicker value={form.category} onChange={(category) => change({ category })} />
        <PositionField
          city={form.city}
          pin={form.pin}
          onCity={(city) => change({ city, pin: null })}
          onPin={(pin) => change({ pin })}
        />
        <label htmlFor="address">
          Address <small>Optional</small>
        </label>
        <input {...text("address")} maxLength="240" autoComplete="off" />
        <HoursField value={form.hours} onChange={(hours) => change({ hours })} />
        <label htmlFor="description">
          What makes it worth the trip? <small>Optional</small>
        </label>
        <textarea {...text("description")} rows="4" maxLength="1500" />
        <div className="pair">
          <div>
            <label htmlFor="phone">
              Phone <small>Optional</small>
            </label>
            <input {...text("phone")} type="tel" maxLength="60" />
          </div>
          <div>
            <label htmlFor="website">
              Website <small>Optional</small>
            </label>
            <input {...text("website")} type="url" placeholder="https://" maxLength="300" />
          </div>
        </div>
        <PhotosField kept={form.keptPhotos} added={form.newPhotos} onChange={change} />

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="btn primary" disabled={busy}>
          {busy ? "Saving" : place ? "Save changes" : "Put it on the street"}
        </button>
      </form>
      <Preview form={form} onRepaint={repaint} />
    </div>
  );
};
