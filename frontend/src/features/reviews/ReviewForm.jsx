import { useState } from "react";
import { toast } from "#/lib/toast.js";
import { deleteReview, saveReview } from "./reviews.api.js";

const StarPicker = ({ legend, value, onChange }) => (
  <fieldset className="star-picker">
    <legend>{legend}</legend>
    {/* Highest first, so CSS can colour every star below the chosen one */}
    {[5, 4, 3, 2, 1].map((n) => (
      <span key={n}>
        <input
          type="radio"
          name="rating"
          id={`star-${n}`}
          checked={value === n}
          onChange={() => onChange(n)}
        />
        <label htmlFor={`star-${n}`} aria-label={n === 1 ? "1 star" : `${n} stars`}>
          ★
        </label>
      </span>
    ))}
  </fieldset>
);

export const ReviewForm = ({ placeId, mine, onChange }) => {
  const [rating, setRating] = useState(mine?.rating || 0);
  const [text, setText] = useState(mine?.text || "");
  const [busy, setBusy] = useState(false);

  const run = async (job, message) => {
    setBusy(true);
    try {
      onChange(await job());
      toast(message);
      return true;
    } catch (error) {
      toast(error.message, "bad");
      return false;
    } finally {
      setBusy(false);
    }
  };

  const save = (event) => {
    event.preventDefault();
    if (!rating) return toast("Pick a rating from 1 to 5 stars", "bad");
    run(() => saveReview(placeId, { rating, text }), "Review saved");
  };

  const remove = async () => {
    if (!(await run(() => deleteReview(placeId), "Review removed"))) return;
    setRating(0);
    setText("");
  };

  return (
    <form onSubmit={save}>
      <StarPicker
        legend={mine ? "Your review" : "Been here? How was it?"}
        value={rating}
        onChange={setRating}
      />
      <label htmlFor="review-text">
        What should someone try or know? <small>Optional</small>
      </label>
      <textarea
        id="review-text"
        rows="3"
        maxLength="1000"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button className="btn primary" disabled={busy}>
        {mine ? "Update review" : "Post review"}
      </button>
      {mine && (
        <button type="button" className="btn quiet" disabled={busy} onClick={remove}>
          Remove
        </button>
      )}
    </form>
  );
};
