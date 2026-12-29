// A small in-memory cache. It keeps the running request, so many people asking for
// the same thing at once cause one call, and it forgets failures straight away.
export const createCache = ({ maxAge, maxSize = 500 }) => {
  const entries = new Map();

  return async (key, load) => {
    const saved = entries.get(key);
    if (saved && Date.now() - saved.at < maxAge) return saved.value;

    const value = load();
    entries.delete(key);
    entries.set(key, { at: Date.now(), value });
    if (entries.size > maxSize) entries.delete(entries.keys().next().value);
    try {
      return await value;
    } catch (error) {
      if (entries.get(key)?.value === value) entries.delete(key);
      throw error;
    }
  };
};
