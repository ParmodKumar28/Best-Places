export const Stars = ({ value }) => (
  <span className="stars" role="img" aria-label={`${value} out of 5`} style={{ "--fill": `${value * 20}%` }}>
    ★★★★★
  </span>
);

export const Rating = ({ place }) => {
  if (!place.ratingCount) return null;
  return (
    <span className="rating">
      <i aria-hidden="true">★</i> {place.rating.toFixed(1)} <small>({place.ratingCount})</small>
    </span>
  );
};
