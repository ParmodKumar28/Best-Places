import { useCallback, useEffect, useState } from "react";

const EMPTY = { key: null, data: null, error: "" };

// Loads data for a key and ignores answers that arrive after the key has changed.
// `load` must be a stable function, such as one from an api.js file.
export const useLoad = (load, key) => {
  const [state, setState] = useState(EMPTY);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!key) return;
    let current = true;
    const settle = (result) => current && setState({ ...EMPTY, key, ...result });
    load(key).then(
      (data) => settle({ data }),
      (error) => settle({ error: error.message }),
    );
    return () => {
      current = false;
    };
  }, [load, key, attempt]);

  const retry = useCallback(() => {
    setState(EMPTY);
    setAttempt((n) => n + 1);
  }, []);
  const setData = useCallback((data) => setState((previous) => ({ ...previous, data })), []);

  const { data, error } = state.key === key ? state : EMPTY;
  return { data, error, retry, setData };
};
