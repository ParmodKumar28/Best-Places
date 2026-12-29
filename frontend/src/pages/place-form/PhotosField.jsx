import { useEffect, useMemo, useState } from "react";
import { Icon } from "#/components/Icon.jsx";
import { preparePhotos } from "#/lib/photos.js";
import { toast } from "#/lib/toast.js";

const MAX = 5;

const usePreviews = (files) => {
  const urls = useMemo(() => files.map((file) => URL.createObjectURL(file)), [files]);
  useEffect(() => () => urls.forEach((url) => URL.revokeObjectURL(url)), [urls]);
  return urls;
};

const Thumbnail = ({ src, onRemove }) => (
  <span>
    <img src={src} alt="" />
    <button type="button" aria-label="Remove photo" onClick={onRemove}>
      <Icon name="close" size={16} />
    </button>
  </span>
);

// kept: photos already saved (urls). added: new files.
export const PhotosField = ({ kept, added, onChange }) => {
  const [busy, setBusy] = useState(false);
  const previews = usePreviews(added);
  const room = MAX - kept.length - added.length;

  const add = async (event) => {
    const files = [...event.target.files];
    event.target.value = "";
    if (files.length > room) toast(`A place can have up to ${MAX} photos`, "bad");
    setBusy(true);
    try {
      onChange({ newPhotos: [...added, ...(await preparePhotos(files.slice(0, room)))] });
    } catch (error) {
      toast(error.message, "bad");
    }
    setBusy(false);
  };

  return (
    <div>
      <p className="label">
        Photos <small>Up to {MAX}</small>
      </p>
      <div className="thumbnails">
        {kept.map((url) => (
          <Thumbnail
            key={url}
            src={url}
            onRemove={() => onChange({ keptPhotos: kept.filter((k) => k !== url) })}
          />
        ))}
        {previews.map((url, i) => (
          <Thumbnail
            key={url}
            src={url}
            onRemove={() => onChange({ newPhotos: added.filter((_, j) => j !== i) })}
          />
        ))}
        {room > 0 && (
          <label htmlFor="photos">
            <Icon name="camera" /> {busy ? "Adding…" : "Add photos"}
            <input id="photos" type="file" accept="image/*" multiple disabled={busy} onChange={add} />
          </label>
        )}
      </div>
    </div>
  );
};
