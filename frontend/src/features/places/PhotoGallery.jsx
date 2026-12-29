import { useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "#/components/Icon.jsx";
import { Modal } from "#/components/Modal.jsx";
import { preparePhotos } from "#/lib/photos.js";
import { session } from "#/lib/session.js";
import { toast } from "#/lib/toast.js";
import { addPhotos, deletePhoto } from "./places.api.js";
import "./PhotoGallery.css";

const MAX_AT_ONCE = 5;

const listPhotos = ({ images = [], visitorPhotos = [] }) => [
  ...images.map((url) => ({ url })),
  ...visitorPhotos.map(({ _id, url, user }) => ({
    id: _id,
    url,
    userId: user?._id,
    by: user?.username || "a visitor",
  })),
];

const Lightbox = ({ name, photos, index, onMove, onClose, onDelete }) => {
  const me = session.use();
  const photo = photos[index];
  const step = (by) => onMove((index + by + photos.length) % photos.length);
  const onKeyDown = (event) => {
    if (event.key === "ArrowRight") step(1);
    if (event.key === "ArrowLeft") step(-1);
  };
  return (
    <Modal label={`Photos of ${name}`} className="lightbox" onClose={onClose}>
      <div onKeyDown={onKeyDown}>
        <img src={photo.url} alt={`${name}, photo ${index + 1} of ${photos.length}`} />
        <div className="bar">
          <p>{photo.by ? `Photo by ${photo.by}` : "From whoever added this place"}</p>
          {photo.id && (me?.isAdmin || photo.userId === me?._id) && (
            <button type="button" className="btn quiet" onClick={() => onDelete(photo)}>
              Remove
            </button>
          )}
          {photos.length > 1 && (
            <>
              <button
                type="button"
                className="round-btn"
                aria-label="Previous photo"
                onClick={() => step(-1)}
              >
                <Icon name="back" />
              </button>
              <button type="button" className="round-btn" aria-label="Next photo" onClick={() => step(1)}>
                <Icon name="arrow" />
              </button>
            </>
          )}
        </div>
      </div>
    </Modal>
  );
};

const AddPhotos = ({ place, busy, onChoose, first }) => {
  const me = session.use();
  const label = first ? "Add the first photo" : "Add a photo";
  if (!me) {
    return (
      <Link to="/sign-in" state={{ from: `/place/${place._id}` }} className="add-photo">
        <Icon name="camera" size={26} /> {label}
      </Link>
    );
  }
  return (
    <label className="add-photo">
      <Icon name="camera" size={26} /> {busy ? "Adding…" : label}
      <input
        id="visitor-photos"
        type="file"
        accept="image/*"
        multiple
        disabled={busy}
        onChange={(event) => {
          const files = [...event.target.files].slice(0, MAX_AT_ONCE);
          event.target.value = "";
          if (files.length) onChoose(files);
        }}
      />
    </label>
  );
};

// onChange receives the place's fresh details after a photo is added or removed
export const PhotoGallery = ({ place, onChange }) => {
  const [broken, setBroken] = useState([]); // photos from 2024 whose files are gone
  const [shown, setShown] = useState(null);
  const [busy, setBusy] = useState(false);
  const photos = listPhotos(place).filter(({ url }) => !broken.includes(url));

  const run = async (job, message) => {
    setBusy(true);
    try {
      onChange(await job());
      toast(message);
    } catch (error) {
      toast(error.message, "bad");
    }
    setBusy(false);
  };
  const add = (files) =>
    run(async () => addPhotos(place._id, await preparePhotos(files)), "Thanks! Your photo is up.");
  const remove = (photo) => {
    setShown(null);
    run(() => deletePhoto(place._id, photo.id), "Photo removed");
  };

  return (
    <div className={photos.length ? "gallery" : "gallery empty"}>
      {photos.map(({ url }, i) => (
        <button
          key={url}
          type="button"
          onClick={() => setShown(i)}
          aria-label={`Open photo ${i + 1} of ${place.name}`}
        >
          <img src={url} alt="" loading="lazy" onError={() => setBroken((list) => [...list, url])} />
        </button>
      ))}
      <AddPhotos place={place} busy={busy} onChoose={add} first={!photos.length} />
      {photos[shown] && (
        <Lightbox
          name={place.name}
          photos={photos}
          index={shown}
          onMove={setShown}
          onClose={() => setShown(null)}
          onDelete={remove}
        />
      )}
    </div>
  );
};
