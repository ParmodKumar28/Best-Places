import { useEffect, useRef, useState } from "react";
import { Icon } from "#/components/Icon.jsx";

const TYPING_PAUSE = 200;

// Keeps what is being typed to itself and passes it on after a short pause,
// because updating the address on every key would drop letters
export const SearchBox = ({ value, placeholder, onChange }) => {
  const [text, setText] = useState(value);
  const sent = useRef(value);
  const timer = useRef(null);

  useEffect(() => {
    if (value === sent.current) return;
    sent.current = value; // changed from outside, such as "Clear the filters"
    setText(value);
  }, [value]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const type = (event) => {
    const next = event.target.value;
    setText(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      sent.current = next;
      onChange(next);
    }, TYPING_PAUSE);
  };

  return (
    <label className="field">
      <Icon name="search" />
      <input
        id="find"
        type="search"
        placeholder={placeholder}
        aria-label={placeholder}
        value={text}
        onChange={type}
      />
    </label>
  );
};
