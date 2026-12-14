import { useEffect, useMemo, useState } from "react";
import { fetchAllProducts, getCachedProducts } from "../search/productCatalog";
import { searchProducts } from "../search/productSearch";

const useDebouncedValue = (value, delay) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    if (!delay) return undefined;
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  // With no delay, use the value directly so there is no one-render lag
  // that could flash a "no results" message.
  return delay ? debounced : value;
};


export function useProductSearch(query, { debounceMs = 200 } = {}) {
  const debouncedQuery = useDebouncedValue(query ?? "", debounceMs);
  const isSearching = debouncedQuery.trim().length > 0;

  const [catalog, setCatalog] = useState(() => getCachedProducts());
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  // Only hit the API once someone actually searches.
  useEffect(() => {
    if (!isSearching) return undefined;
    let cancelled = false;
    setError(false);
    fetchAllProducts({ force: attempt > 0 })
      .then((items) => {
        if (!cancelled) setCatalog(items);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [isSearching, attempt]);

  const { items, fuzzy } = useMemo(
    () =>
      isSearching && catalog
        ? searchProducts(catalog, debouncedQuery)
        : { items: [], fuzzy: false },
    [isSearching, catalog, debouncedQuery],
  );

  return {
    results: items,
    fuzzy,
    isSearching,
    error: isSearching && !catalog && error,
    // "Loading" also covers the debounce gap, so UIs never claim "no results"
    // for a query that has not been searched yet.
    loading:
      isSearching && !error && (!catalog || debouncedQuery !== (query ?? "")),
    retry: () => setAttempt((n) => n + 1),
  };
}