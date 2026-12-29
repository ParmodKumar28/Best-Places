import { Link } from "react-router-dom";
import { Stars } from "#/components/Rating.jsx";
import { session } from "#/lib/session.js";
import { ReviewForm } from "./ReviewForm.jsx";
import "./Reviews.css";

const formatDate = (date) =>
  new Date(date).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

const titleFor = ({ rating, ratingCount }) => {
  if (!ratingCount) return "No reviews yet";
  return `${rating.toFixed(1)} from ${ratingCount} ${ratingCount === 1 ? "review" : "reviews"}`;
};

const ReviewList = ({ reviews }) => (
  <ul>
    {reviews.map(({ _id, user, rating, text, updatedAt }) => (
      <li key={_id}>
        <b>{user?.username || "Someone"}</b> <Stars value={rating} />{" "}
        <time dateTime={updatedAt}>{formatDate(updatedAt)}</time>
        {text && <p>{text}</p>}
      </li>
    ))}
  </ul>
);

const YourTurn = ({ place, reviews, onChange }) => {
  const me = session.use();
  if (!me) {
    return (
      <p className="ask">
        Been here?{" "}
        <Link to="/sign-in" state={{ from: `/place/${place._id}` }}>
          Sign in
        </Link>{" "}
        to tell the next visitor what to expect.
      </p>
    );
  }
  if (place.admin === me._id) {
    return <p className="ask">You added this place, so its reviews come from other people.</p>;
  }
  const mine = reviews.find((review) => review.user?._id === me._id);
  return <ReviewForm key={me._id} placeId={place._id} mine={mine} onChange={onChange} />;
};

// onChange receives { rating, ratingCount, reviews } after a review is saved or removed
export const Reviews = ({ place, reviews, onChange }) => (
  <section className="reviews">
    <h2>{titleFor(place)}</h2>
    <div className="columns">
      <YourTurn place={place} reviews={reviews} onChange={onChange} />
      {reviews.length > 0 && <ReviewList reviews={reviews} />}
    </div>
  </section>
);
