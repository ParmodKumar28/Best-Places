import { memo } from "react";
import { Goods } from "./Goods.jsx";
import { getLook, getSign } from "./look.js";
import { Roof } from "./Roof.jsx";
import "./Shopfront.css";

const Upstairs = ({ windows, top, trim, night }) =>
  windows.map(({ x, home }) => {
    const y = top + 16;
    const glass = night ? (home ? "#ffd772" : "#2c1c48") : "#6f93a8";
    return (
      <g key={x}>
        <path d={`M${x - 15} ${y + 46}V${y + 10}q0-14 15-14t15 14v36z`} fill={trim} />
        <path d={`M${x - 11} ${y + 43}V${y + 11}q0-11 11-11t11 11v32z`} fill={glass} />
        <path d={`M${x - 1} ${y}h2v43h-2zM${x - 11} ${y + 20}h22v2h-22z`} fill={trim} />
        <path d={`M${x - 18} ${y + 44}h36v4h-36z`} fill={trim} />
      </g>
    );
  });

const Window = ({ kind, look, glass, night, dimmed }) => (
  <>
    <rect x="12" y="160" width="110" height="66" fill={look.trim} />
    <rect x="16" y="160" width="102" height="62" fill={glass} />
    <g opacity={dimmed ? 0.85 : 1}>
      <Goods kind={kind} accent={look.accent} />
    </g>
    <path d="M22 160h14l-20 34v-24zM44 160h7l-35 58v-10z" fill="#fff" opacity=".28" />
    <g className="shutter">
      <rect x="14" y="158" width="106" height="66" fill={night ? "#5d5470" : "#a9a3b2"} />
      <path
        d="M14 168h106M14 177h106M14 186h106M14 195h106M14 204h106M14 213h106"
        stroke="#0003"
        strokeWidth="2"
      />
      <rect x="58" y="216" width="18" height="4" rx="2" fill="#4a3f59" />
    </g>
    <path d="M8 224h118v7H8z" fill={look.trim} />
    <path d="M12 231h110v19H12z" fill={look.board} opacity=".85" />
  </>
);

const DoorSign = ({ open }) => (
  <g className="doorsign">
    <path d="M150 188l8-7 8 7" fill="none" stroke="#2b1236" />
    <rect x="145" y="188" width="26" height="12" rx="2" fill={open ? "#0a6e5c" : "#b3213f"} />
    <text x="158" y="197" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#fff">
      {open ? "Open" : "Shut"}
    </text>
  </g>
);

const Door = ({ look, glass, state }) => (
  <>
    <rect x="132" y="158" width="52" height="92" fill={look.trim} />
    <rect x="137" y="162" width="42" height="88" fill={glass} />
    <g className="door">
      <rect x="137" y="162" width="42" height="88" fill={look.board} />
      <path d="M143 184q0-15 15-15t15 15v28h-30z" fill={glass} />
      <circle cx="173" cy="221" r="2.6" fill="#ffd34d" />
      {state !== "unknown" && <DoorSign open={state === "open"} />}
    </g>
    <path d="M128 246h60v4h-60z" fill="#8c8296" />
  </>
);

const Sign = ({ name, look }) => {
  const { size, lines } = getSign(name, look.lettering);
  return (
    <>
      <rect x="13" y="105" width="178" height="36" rx="3" fill="#2b123640" />
      <rect x="10" y="102" width="180" height="36" rx="3" fill={look.board} />
      <rect x="13" y="105" width="174" height="30" rx="2" fill="none" stroke={look.letters} opacity=".55" />
      <text
        textAnchor="middle"
        fill={look.letters}
        fontSize={size}
        style={{ fontFamily: look.lettering.fontFamily }}
      >
        {lines.map(({ text, y }) => (
          <tspan key={y} x="100" y={y}>
            {text}
          </tspan>
        ))}
      </text>
    </>
  );
};

const STRIPES = [...Array(8).keys()];

const Awning = ({ look }) => (
  <g className="awning">
    <path d="M8 166h184v5H8z" fill="#2b123626" />
    {STRIPES.map((i) => (
      <path
        key={i}
        d={`M${14 + i * 21.5} 141h21.5l${(i - 3) * 0.86} 20a11.5 8 0 0 1-23 0z`}
        fill={i % 2 ? "#fff8f0" : look.accent}
      />
    ))}
    <path d="M12 139h176v4H12z" fill={look.board} />
  </g>
);

const glassColour = (state, night) => {
  if (state === "open") return "#ffdf7e";
  return night ? "#3a2a55" : "#cfe6ea";
};

// Every place gets its own shopfront. It is only a picture, so the name, kind and
// opening state must also be written next to it.
export const Shopfront = memo(function Shopfront({
  id,
  name,
  kind = "more",
  state = "unknown",
  night = false,
}) {
  const look = getLook(id, night);
  const { top, height, wall, trim } = look;
  const glass = glassColour(state, night);

  return (
    <svg className={`shopfront ${state}`} viewBox="0 0 200 250" aria-hidden="true">
      <Roof shape={look.roof} top={top} wall={wall} trim={trim} />
      <path d={`M0 ${top}h200v${height}H0z`} fill={wall} />
      <Upstairs windows={look.windows} top={top} trim={trim} night={night} />
      <path d={`M190 ${top + 4}h10V250h-10z`} fill="#2b12361f" />
      <path d={`M0 ${top + 4}h3V250H0z`} fill={night ? "#ffffff26" : "#ffffff59"} />
      <Window kind={kind} look={look} glass={glass} night={night} dimmed={state === "unknown"} />
      <Door look={look} glass={glass} state={state} />
      <Sign name={name} look={look} />
      <Awning look={look} />
    </svg>
  );
});

// The same drawing for a saved place
export const PlaceFront = ({ place, state, night }) => (
  <Shopfront
    id={place.look || place._id}
    name={place.name}
    kind={place.category}
    state={state}
    night={night}
  />
);
