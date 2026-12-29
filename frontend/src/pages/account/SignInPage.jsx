import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Kerb } from "#/components/street/Kerb.jsx";
import { Shopfront } from "#/components/street/Shopfront.jsx";
import { Sky } from "#/components/street/Sky.jsx";
import { useTitle } from "#/hooks/useTitle.js";
import { http } from "#/lib/http.js";
import { session } from "#/lib/session.js";
import { toast } from "#/lib/toast.js";
import "./Account.css";

const COPY = {
  signIn: {
    path: "/users/login",
    title: "Sign in",
    button: "Sign in",
    switch: "I’m new here",
    hello: "Welcome back",
  },
  join: {
    path: "/users/register",
    title: "Create an account",
    button: "Create account",
    switch: "I already have an account",
    hello: "Welcome",
  },
};

export const SignInPage = () => {
  const from = useLocation().state?.from || "/me";
  const me = session.use();
  const [mode, setMode] = useState("signIn");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const copy = COPY[mode];
  const joining = mode === "join";
  useTitle(copy.title);
  if (me) return <Navigate to={from} replace />;

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const account = await http.post(copy.path, Object.fromEntries(new FormData(event.target)));
      toast(`${copy.hello}, ${account.username}`);
      session.set(account);
    } catch (failure) {
      setError(failure.message);
      setBusy(false);
    }
  };

  const switchMode = () => {
    setMode(joining ? "signIn" : "join");
    setError("");
  };

  return (
    <Sky phase="dusk" className="doorstep">
      <div className="band">
        <form onSubmit={submit} className="card">
          <h1>{copy.title}</h1>
          <p>You need an account to add places, photos and reviews. Browsing is open to everyone.</p>
          {joining && (
            <>
              <label htmlFor="username">Your name</label>
              <input id="username" name="username" autoComplete="nickname" maxLength="40" required />
              <small>Shown next to your reviews and photos.</small>
            </>
          )}
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required />
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            minLength={joining ? 8 : undefined}
            autoComplete={joining ? "new-password" : "current-password"}
            required
          />
          {joining && <small>At least 8 characters.</small>}
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button className="btn primary" disabled={busy}>
            {copy.button}
          </button>
          <button type="button" className="text-btn" onClick={switchMode}>
            {copy.switch}
          </button>
        </form>
        <div className="shop-row" aria-hidden="true">
          <Shopfront id="door-2" name="Come on in" kind="cafe" state="open" />
          <Shopfront id="door-9" name="Corner Books" kind="books" state="open" />
        </div>
      </div>
      <Kerb busy />
    </Sky>
  );
};
