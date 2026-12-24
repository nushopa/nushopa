import axios from "axios";
import { API_BASE_URL } from "../apiBase.js";


const PAGE_SIZE = 100;
const MAX_PAGES = 100; // safety net against a runaway loop
const BATCH = 5; // pages fetched in parallel
const TTL_MS = 5 * 60 * 1000;

// One cache/in-flight entry per department ("" = backend default).
const caches = new Map(); // key -> { items, at }
const inflight = new Map(); // key -> Promise

const cacheKey = (department) => (department ? String(department) : "");

const fetchPage = async (page, department) => {
  const departmentParam = department
    ? `&department=${encodeURIComponent(department)}`
    : "";
  const { data } = await axios.get(
    `${API_BASE_URL}product?page=${page}&limit=${PAGE_SIZE}${departmentParam}`,
    { timeout: 15000 },
  );
  return {
    products: Array.isArray(data?.products) ? data.products.filter(Boolean) : [],
    totalPages: Number(data?.totalPages) || null,
  };
};

const dedupe = (items) => {
  const seen = new Set();
  return items.filter((p) => {
    const id = p._id ?? JSON.stringify(p);
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
};

const loadAll = async (department) => {
  const first = await fetchPage(1, department);
  let items = [...first.products];

  if (first.totalPages) {
    const last = Math.min(first.totalPages, MAX_PAGES);
    for (let start = 2; start <= last; start += BATCH) {
      const pages = [];
      for (let p = start; p < start + BATCH && p <= last; p++) pages.push(p);
      const results = await Promise.all(
        pages.map((page) => fetchPage(page, department)),
      );
      results.forEach((r) => items.push(...r.products));
    }
  } else {
    // Server did not report totalPages: keep going until a page adds nothing.
    for (let page = 2; page <= MAX_PAGES; page++) {
      const { products } = await fetchPage(page, department);
      const before = dedupe(items).length;
      items = dedupe([...items, ...products]);
      if (items.length === before) break;
    }
  }

  return dedupe(items);
};

/** Synchronously returns the cached catalogue (or null if not loaded yet). */
export const getCachedProducts = (department = "") => {
  const entry = caches.get(cacheKey(department));
  return entry?.items ?? null;
};

/** Loads (or returns the cached) full catalogue for a department. */
export function fetchAllProducts({ force = false, department = "" } = {}) {
  const key = cacheKey(department);
  const cache = caches.get(key);
  if (!force && cache && Date.now() - cache.at < TTL_MS) {
    return Promise.resolve(cache.items);
  }
  if (inflight.has(key)) return inflight.get(key);

  const request = loadAll(department)
    .then((items) => {
      caches.set(key, { items, at: Date.now() });
      return items;
    })
    .catch((error) => {
      // A stale catalogue is better than none; a partial one is never cached.
      if (cache) return cache.items;
      throw error;
    })
    .finally(() => {
      inflight.delete(key);
    });

  inflight.set(key, request);
  return request;
}
