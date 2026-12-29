import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { forgetCity } from "#/features/cities/cities.api.js";
import { deletePlace } from "#/features/places/places.api.js";
import { removeStop } from "#/features/walk/walk.store.js";
import { session } from "#/lib/session.js";
import { toast } from "#/lib/toast.js";

export const OwnerActions = ({ place }) => {
  const me = session.use();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  if (!me || (!me.isAdmin && place.admin !== me._id)) return null;

  const remove = async () => {
    try {
      await deletePlace(place._id);
      removeStop(place._id);
      forgetCity(place.cityId);
      toast("Place removed");
      navigate("/me", { replace: true });
    } catch (error) {
      toast(error.message, "bad");
    }
  };

  return (
    <div className="actions owner-actions">
      <Link to={`/edit/${place._id}`} className="btn quiet">
        Edit this place
      </Link>
      {confirming ? (
        <>
          <button type="button" className="btn danger" onClick={remove}>
            Yes, remove it
          </button>
          <button type="button" className="btn quiet" onClick={() => setConfirming(false)}>
            Keep it
          </button>
        </>
      ) : (
        <button type="button" className="btn quiet" onClick={() => setConfirming(true)}>
          Remove
        </button>
      )}
    </div>
  );
};
