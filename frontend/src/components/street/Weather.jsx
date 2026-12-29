import "./Weather.css";

const PIECES = { rain: 46, snow: 40 };

// Spread out evenly but not in a visible pattern
const fall = (i, count) => ({
  left: `${((i * 61) % count) * (100 / count)}%`,
  animationDelay: `${-((i * 37) % 100) / 40}s`,
  animationDuration: `${0.7 + ((i * 13) % 10) / 20}s`,
});

export const Weather = ({ kind }) => {
  if (kind === "fog") return <div className="fog" />;
  const count = PIECES[kind];
  if (!count) return null;
  return (
    <div className={kind}>
      {[...Array(count).keys()].map((i) => (
        <i key={i} style={fall(i, count)} />
      ))}
    </div>
  );
};
