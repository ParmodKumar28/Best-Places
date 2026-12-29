// What stands in the window for each kind of place, drawn between x 16-118 and y 160-222

const Food = () => (
  <>
    {[34, 67, 100].map((x) => (
      <g key={x}>
        <path d={`M${x} 160v12`} stroke="#5b4636" strokeWidth="1.5" />
        <path d={`M${x - 9} 180a9 9 0 0 1 18 0z`} fill="#c98a2b" />
      </g>
    ))}
    {[42, 90].map((x) => (
      <g key={x}>
        <path
          className="steam"
          d={`M${x - 5} 200q-4-5 0-9t0-8M${x + 5} 200q-4-5 0-9t0-8`}
          fill="none"
          stroke="#fff"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <ellipse cx={x} cy="206" rx="17" ry="4" fill="#d9482b" />
        <path d={`M${x - 18} 206h36q-2 16-12 16h-12q-10 0-12-16z`} fill="#fff" />
        <path d={`M${x + 4} 222h2q10 0 12-16h-6q0 12-8 16z`} fill="#0002" />
      </g>
    ))}
  </>
);

const Cafe = ({ accent }) => (
  <>
    <rect x="24" y="186" width="42" height="36" rx="4" fill="#b9c0c9" />
    <rect x="24" y="186" width="42" height="10" rx="4" fill="#7b8592" />
    <path d="M36 200h18v5H36zM43 205h4v6h-4z" fill="#3e4650" />
    <path d="M39 212h12v7q0 3-3 3h-6q-3 0-3-3z" fill="#fff" />
    {[78, 98].map((x) => (
      <g key={x}>
        <path
          className="steam"
          d={`M${x + 6} 203q-4-5 0-9t0-7`}
          fill="none"
          stroke="#fff"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path d={`M${x} 207h14v8q0 7-7 7t-7-7z`} fill={accent} />
        <path d={`M${x + 14} 209q5 0 4 4t-5 3`} fill="none" stroke={accent} strokeWidth="2" />
      </g>
    ))}
  </>
);

const Sweets = () => (
  <>
    <path d="M40 222v-6h-12v-4h40v4H56v6z" fill="#cfd6dd" />
    <rect x="30" y="198" width="36" height="14" rx="3" fill="#f7a6bd" />
    <rect x="35" y="185" width="26" height="13" rx="3" fill="#fff" />
    <path d="M30 203q4 6 9 0t9 0 9 0 9 0v-2q0-3-3-3H33q-3 0-3 3z" fill="#fff" />
    <circle cx="48" cy="181" r="5" fill="#d3203f" />
    {[78, 98].map((x, i) => (
      <g key={x}>
        <rect x={x} y="194" width="15" height="28" rx="4" fill="#ffffffa8" />
        {[218, 211, 204].map((y) => (
          <g key={y} fill={i ? "#0c8f88" : "#f0a51f"}>
            <circle cx={x + 4.5} cy={y} r="3.3" />
            <circle cx={x + 10.5} cy={y - 2} r="3.3" />
          </g>
        ))}
        <rect x={x - 1} y="190" width="17" height="6" rx="2" fill="#7a1f3d" />
      </g>
    ))}
  </>
);

const Clothes = ({ accent }) => (
  <>
    {[
      [42, accent],
      [90, "#f0a51f"],
    ].map(([x, fill], i) => (
      <g key={x}>
        <path d={`M${x} 212v10M${x - 9} 222h18`} stroke="#4a3a52" strokeWidth="2.5" />
        <circle cx={x} cy="171" r="4.5" fill="#e9cdb5" />
        {i ? (
          <path d={`M${x - 11} 179q5-3 7-2 4 4 8 0 2-1 7 2l3 12-5 2-1-3v23h-16v-23l-1 3-5-2z`} fill={fill} />
        ) : (
          <path d={`M${x - 8} 178q8 6 16 0l-2 14 13 22H${x - 19}l13-22z`} fill={fill} />
        )}
        <path d={`M${x + 1} 180l1 33h${i ? 6 : 16}l${i ? "0-22" : "-12-21"} 1-13z`} fill="#0002" />
      </g>
    ))}
  </>
);

const Jewellery = () => (
  <>
    {[40, 94].map((x) => (
      <g key={x}>
        <path d={`M${x - 5} 178h10v8q12 4 12 22v14h-34v-14q0-18 12-22z`} fill="#4b2a7b" />
        <path
          d={`M${x - 10} 192q10 26 20 0`}
          fill="none"
          stroke="#ffd34d"
          strokeWidth="3"
          strokeDasharray="3 1.5"
        />
        <path className="glint" d={`M${x} 204l4 5-4 6-4-6z`} fill="#4fe0d2" />
      </g>
    ))}
    <path d="M58 222v-8h18v8z" fill="#b3213f" />
    <circle cx="67" cy="207" r="6" fill="none" stroke="#ffd34d" strokeWidth="2.5" />
    <path className="glint" d="M67 194l5 5-5 5-5-5z" fill="#fff" />
  </>
);

const spines = ["#d9482b", "#0c8f88", "#f0a51f", "#4b2a7b", "#1f6fb5", "#b3213f"];

const Books = () => (
  <>
    <path d="M18 192h98v3H18z" fill="#7a4a2a" />
    {[...Array(14)].map((_, i) => {
      const h = [20, 24, 18, 22][i % 4];
      return (
        <g key={i} fill={spines[(i * 5) % 6]}>
          {i !== 9 && <rect x={21 + i * 6.7} y={192 - h} width="5.6" height={h} />}
          {i < 7 && <rect x={21 + i * 6.7} y={222 - h} width="5.6" height={h} />}
        </g>
      );
    })}
    <path d="M72 218l18-7 18 7v-13l-18-6-18 6z" fill="#fff" />
    <path d="M90 199v12l18 7v-13z" fill="#e4dced" />
  </>
);

const Crafts = () => (
  <>
    <path d="M35 194h14v5q12 5 12 13 0 10-9 10H32q-9 0-9-10 0-8 12-13z" fill="#d06a3c" />
    <path d="M23 210h38v4H23z" fill="#fff3d6" />
    <path d="M75 176h9v9q8 6 8 19 0 18-6 18H73q-6 0-6-18 0-13 8-19z" fill="#1f6fb5" />
    <path d="M68 200q6-6 12 0t12 0v5q-6 6-12 0t-12 0z" fill="#fff" />
    <path d="M97 204h18l-3 18h-12z" fill="#f0a51f" />
    <path d="M106 204q-9-10-8-18 8 4 8 18 1-13 9-17 1 9-9 17z" fill="#2f7a39" />
  </>
);

const Market = () => (
  <>
    {[
      [20, "#d9482b"],
      [53, "#f0a51f"],
      [86, "#5c9e3a"],
    ].map(([x, fill]) => (
      <g key={x}>
        {[4, 13, 22].map((dx) => (
          <circle key={dx} cx={x + dx + 1.5} cy="207" r="5.5" fill={fill} />
        ))}
        {[9, 18].map((dx) => (
          <circle key={dx} cx={x + dx + 1} cy="200" r="5.5" fill={fill} />
        ))}
        <path d={`M${x} 208h29v14H${x}z`} fill="#b07a45" />
        <path d={`M${x} 214h29v1.5H${x}z`} fill="#7a4a2a" />
      </g>
    ))}
    <path d="M22 160l6 14 6-14M100 160l5 12 5-12" fill="#ffd34d" />
  </>
);

const More = ({ accent }) => (
  <>
    <rect x="26" y="196" width="32" height="26" fill={accent} />
    <path d="M39 196h6v26h-6zM42 196q-12-12-14-3 2 5 14 3 12-12 14-3-2 5-14 3z" fill="#ffd34d" />
    <rect x="68" y="184" width="22" height="38" rx="3" fill="#0c8f88" />
    <circle cx="79" cy="196" r="6" fill="#e9f7f1" />
    <path d="M96 208h18v14H96z" fill="#f0a51f" />
  </>
);

const GOODS = {
  food: Food,
  cafe: Cafe,
  sweets: Sweets,
  clothes: Clothes,
  jewellery: Jewellery,
  books: Books,
  crafts: Crafts,
  market: Market,
  more: More,
};

export const Goods = ({ kind, accent }) => {
  const Display = GOODS[kind] || More;
  return <Display accent={accent} />;
};
