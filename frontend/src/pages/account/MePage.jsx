import { Link } from "react-router-dom";
import { Message } from "#/components/Message.jsx";
import { loadMyPlaces } from "#/features/places/places.api.js";
import { Street, StreetCard } from "#/features/places/Street.jsx";
import { useLoad } from "#/hooks/useLoad.js";
import { useNow } from "#/hooks/useNow.js";
import { useTitle } from "#/hooks/useTitle.js";
import { session } from "#/lib/session.js";
import { localTime } from "#/lib/time.js";
import { toast } from "#/lib/toast.js";
import "./Account.css";

const MyStreet = ({ userId }) => {
  const { data: places, error, retry } = useLoad(loadMyPlaces, userId);
  const time = localTime(useNow());
  if (error) return <Message title="We couldn’t load your places" text={error} retry={retry} />;
  if (!places) return <Message text="Finding your places" />;
  if (!places.length) {
    return <Message title="No shopfronts yet" text="Add the place you always tell friends about." />;
  }
  return (
    <Street phase="day">
      {places.map((place) => (
        <StreetCard key={place._id} place={place} time={time} note={place.city} />
      ))}
    </Street>
  );
};

export const MePage = () => {
  useTitle("My places");
  const me = session.use();
  const signOut = () => {
    session.set(null);
    toast("Signed out");
  };
  return (
    <>
      <div className="band page my-header">
        <div>
          <h1>{me.username}’s street</h1>
          <p>The places you’ve added.</p>
        </div>
        <div className="actions">
          <Link to="/add" className="btn primary" viewTransition>
            Add a place
          </Link>
          <button type="button" className="btn quiet" onClick={signOut}>
            Sign out
          </button>
        </div>
      </div>
      <MyStreet userId={me._id} />
    </>
  );
};
