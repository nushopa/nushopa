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


export function useProductSearch(
  query,
  { debounceMs = 200, department = "", enabled = true } = {},
) {
  const debouncedQuery = useDebouncedValue(query ?? "", debounceMs);
  const isSearching = debouncedQuery.trim().length > 0;

  // Track which department the catalogue belongs to, so switching
  // departments never searches the previous department's products.
  const [catalogState, setCatalogState] = useState(() => ({
    department,
    items: getCachedProducts(department),
  }));
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const catalog =
    catalogState.department === department ? catalogState.items : null;

  // Only hit the API once someone actually searches.
  useEffect(() => {
    if (!isSearching || !enabled) return undefined;
    let cancelled = false;
    setError(false);
    fetchAllProducts({ force: attempt > 0, department })
      .then((items) => {
        if (!cancelled) setCatalogState({ department, items });
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [isSearching, attempt, department, enabled]);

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
      isSearching &&
      !error &&
      (!enabled || !catalog || debouncedQuery !== (query ?? "")),
    retry: () => setAttempt((n) => n + 1),
  };
}
