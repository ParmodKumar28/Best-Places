import { Shopfront } from "#/components/street/Shopfront.jsx";
import { SAMPLE_WALK } from "./content.js";

export const WalkTeaser = () => (
  <section className="band walk-teaser">
    <h2>A day out with no shut doors</h2>
    <p>
      Tap the plus on the places you like. We put them in an order that gets you there while they’re open,
      with a link to send to whoever is coming along.
    </p>
    <ol>
      {SAMPLE_WALK.map(({ name, kind, time, note }) => (
        <li key={name}>
          <Shopfront id={`walk-${name}`} name={name} kind={kind} state="open" />
          <time>{time}</time>
          <p>{note}</p>
        </li>
      ))}
    </ol>
    <p className="small">An example with made-up shops.</p>
  </section>
);
