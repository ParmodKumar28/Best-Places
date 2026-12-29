import "./Kerb.css";

const PEOPLE = [
  { coat: "#d61f4f", hair: "#2b1236", skin: "#a9714b", seconds: 58, start: 0.1 },
  { coat: "#0c8f88", hair: "#5c2413", skin: "#e0ac87", seconds: 74, start: 0.55, back: true },
  { coat: "#ffc933", hair: "#1b0c24", skin: "#7d4f33", seconds: 66, start: 0.78 },
  { coat: "#1f6fb5", hair: "#8d8198", skin: "#c98f68", seconds: 90, start: 0.3, back: true },
];

const Person = ({ coat, hair, skin, umbrella }) => (
  <svg viewBox="0 -14 40 94" className="person">
    <path className="leg" d="M18 48l-1 28h6" />
    <path className="leg other" d="M22 48l1 28h6" />
    <path d="M10 54l3-27q1-6 7-6t7 6l3 27z" fill={coat} />
    <path d="M20 21q7 0 7 6l3 27h-7z" fill="#0002" />
    <circle cx="20" cy="13" r="7.5" fill={skin} />
    <path d="M12 14q-1-10 8-10 8 0 8 7-6-1-8-3-1 5-8 6z" fill={hair} />
    {umbrella && (
      <>
        <path d="M27 38V-4" stroke="#2b1236" strokeWidth="2" />
        <path
          d="M4 4q4-17 23-17T50 4q-6-4-11.5 0-6-4-11.5 0-6-4-11.5 0Q10 0 4 4z"
          fill={hair}
          transform="translate(-4)"
        />
      </>
    )}
  </svg>
);

const Rickshaw = () => (
  <svg className="rickshaw" viewBox="0 0 150 96">
    <path d="M20 66L25 26Q27 14 40 13l50-1q12 0 18 14l12 28q13 2 14 15v8H18z" fill="#ffc933" />
    <path d="M18 60h114q2 4 2 9v8H18z" fill="#0c8f88" />
    <path d="M34 26h26v32H29zM66 26h24q6 0 9 8l9 24H66z" fill="#fff4d6" />
    <path d="M80 58V44q0-5 6-5t6 5v14z" fill="#7a1f3d" />
    <circle cx="86" cy="33" r="6" fill="#8a5a3c" />
    <path d="M90 46l12 5" stroke="#8a5a3c" strokeWidth="4" strokeLinecap="round" />
    <path d="M18 70h116v7H18z" fill="#0a5c58" />
    <circle cx="131" cy="63" r="4" fill="#fff" />
    {[42, 114].map((x) => (
      <g key={x}>
        <circle cx={x} cy="80" r="13" fill="#2b1236" />
        <circle cx={x} cy="80" r="5" fill="#d9d3df" />
      </g>
    ))}
  </svg>
);

// Pavement and road. `busy` adds people walking by, with umbrellas when it rains.
export const Kerb = ({ busy = false, traffic = false, weather }) => (
  <div className="kerb" aria-hidden="true">
    {busy &&
      PEOPLE.map(({ seconds, start, back, ...person }) => (
        <span
          key={person.coat}
          className={back ? "stroller back" : "stroller"}
          style={{ animationDuration: `${seconds}s`, animationDelay: `${-seconds * start}s` }}
        >
          <Person {...person} umbrella={weather === "rain"} />
        </span>
      ))}
    {traffic && <Rickshaw />}
  </div>
);
