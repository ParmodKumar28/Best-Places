import { Link } from "react-router-dom";
import { Message } from "#/components/Message.jsx";

export const NothingHere = ({ city, isEmpty, addPath, onClear }) => {
  if (isEmpty) {
    return (
      <Message
        title="An empty street, for now"
        text={`Nobody has mapped ${city.name}’s shops yet. You could be the first.`}
      >
        <Link to={addPath} className="btn primary">
          Add a place
        </Link>
      </Message>
    );
  }
  return (
    <Message title="Nothing on this street" text="No place matches all of that. Try taking a filter off.">
      <button type="button" className="btn primary" onClick={onClear}>
        Clear the filters
      </button>
    </Message>
  );
};
