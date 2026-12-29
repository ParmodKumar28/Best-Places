import { Link } from "react-router-dom";
import { Message } from "#/components/Message.jsx";
import { Layout } from "./Layout.jsx";

const BackToStart = () => (
  <Link to="/" className="btn primary">
    Back to the start
  </Link>
);

export const NotFoundPage = () => (
  <Message title="Wrong turn" text="There’s no page at this address.">
    <BackToStart />
  </Message>
);

export const CrashPage = () => (
  <Layout>
    <Message
      title="Something fell off the shelf"
      text="This page ran into a problem. Reloading usually fixes it."
    >
      <BackToStart />
    </Message>
  </Layout>
);
