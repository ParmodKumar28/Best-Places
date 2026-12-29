import { Link } from "react-router-dom";
import { Icon } from "#/components/Icon.jsx";
import { Shopfront } from "#/components/street/Shopfront.jsx";

export const Invite = () => (
  <section className="band invite">
    <div>
      <h2>Know a place that isn’t here?</h2>
      <p>
        Put it on the street with a photo and its hours. The next person who lands in your city will find it.
      </p>
      <Link to="/add" className="btn light" viewTransition>
        Add a place <Icon name="arrow" />
      </Link>
    </div>
    <Shopfront id="invite-7" name="Your favourite" kind="market" state="open" />
  </section>
);
