import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { MOODS } from "#/features/places/moods.js";
import { KINDS } from "#/lib/kinds.js";

// The filters live in the address, so a filtered street can be shared or bookmarked
export const useFilters = () => {
  const [params, setParams] = useSearchParams();

  const filters = useMemo(() => {
    const known = (key, options) => (Object.hasOwn(options, params.get(key)) ? params.get(key) : "");
    return {
      q: params.get("q") || "",
      kind: known("kind", KINDS),
      mood: known("mood", MOODS),
      sort: params.get("sort") || "best",
      openNow: params.has("open"),
      local: params.has("local"),
      view: params.get("view") === "map" ? "map" : "street",
    };
  }, [params]);

  // Empty values are left out of the address
  const change = (changes) =>
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        for (const [key, value] of Object.entries(changes)) {
          if (value) next.set(key, value);
          else next.delete(key);
        }
        return next;
      },
      { replace: true, preventScrollReset: true },
    );

  const clear = () => setParams({}, { replace: true, preventScrollReset: true });

  return { filters, change, clear };
};
