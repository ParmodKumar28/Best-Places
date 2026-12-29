import { Link, NavLink } from "react-router-dom";
import { Icon } from "#/components/Icon.jsx";
import { Logo } from "#/components/Logo.jsx";
import { stops } from "#/features/walk/walk.store.js";
import { session } from "#/lib/session.js";

const AccountLink = () => {
  const me = session.use();
  if (!me) {
    return (
      <NavLink to="/sign-in" className="sign-in" viewTransition>
        Sign in
      </NavLink>
    );
  }
  return (
    <NavLink to="/me" className="avatar" aria-label={`Your account, ${me.username}`} viewTransition>
      {[...me.username][0].toUpperCase()}
    </NavLink>
  );
};

export const Nav = () => {
  const count = stops.use().length;
  return (
    <header className="nav">
      <Link to="/" viewTransition>
        <Logo />
      </Link>
      <nav aria-label="Main">
        <NavLink to="/walk" viewTransition>
          <Icon name="walk" /> <span>My walk</span>
          {count > 0 && (
            <b className="count" key={count}>
              {count}
            </b>
          )}
        </NavLink>
        <NavLink to="/add" viewTransition>
          <Icon name="plus" /> <span>Add a place</span>
        </NavLink>
        <AccountLink />
      </nav>
    </header>
  );
};
