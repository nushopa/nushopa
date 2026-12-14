import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("axios", () => ({ default: { get: vi.fn() } }));
vi.mock("../apiBase.js", () => ({ API_BASE_URL: "http://api.test/" }));

import axios from "axios";
import { searchProducts } from "./productSearch";

const mk = (id, name) => ({ _id: id, product_name: name, product_cat: "Veg" });
const PAGES = {
  1: [mk("1", "Tomato"), mk("2", "Onion")],
  2: [mk("3", "Pepper"), mk("4", "Yam")],
  3: [mk("5", "Plantain"), mk("2", "Onion")], // duplicate id across pages
};

const mockApi = () =>
  axios.get.mockImplementation(async (url) => {
    const page = Number(new URL(url).searchParams.get("page"));
    return { data: { products: PAGES[page] ?? [], totalPages: 3 } };
  });

describe("fetchAllProducts", () => {
  let fetchAllProducts;
  beforeEach(async () => {
    vi.resetModules();
    axios.get.mockReset();
    ({ fetchAllProducts } = await import("./productCatalog"));
  });

  it("loads every page so products beyond page 1 can be found", async () => {
    mockApi();
    const all = await fetchAllProducts();
    expect(all.map((p) => p.product_name).sort()).toEqual(
      ["Onion", "Pepper", "Plantain", "Tomato", "Yam"],
    );
    // This is the original bug: "plantain" lives on page 3.
    expect(searchProducts(all, "plantain").items).toHaveLength(1);
  });

  it("de-duplicates products that appear on two pages", async () => {
    mockApi();
    const all = await fetchAllProducts();
    expect(all.filter((p) => p._id === "2")).toHaveLength(1);
  });

  it("caches the result and shares one in-flight request", async () => {
    mockApi();
    await Promise.all([fetchAllProducts(), fetchAllProducts()]);
    expect(axios.get).toHaveBeenCalledTimes(3); // 3 pages, once
    await fetchAllProducts();
    expect(axios.get).toHaveBeenCalledTimes(3); // cached
  });

  it("never caches a partial catalogue when a page fails", async () => {
    axios.get.mockImplementation(async (url) => {
      const page = Number(new URL(url).searchParams.get("page"));
      if (page === 2) throw new Error("boom");
      return { data: { products: PAGES[page], totalPages: 3 } };
    });
    await expect(fetchAllProducts()).rejects.toThrow("boom");
    mockApi();
    const all = await fetchAllProducts();
    expect(all).toHaveLength(5);
  });

  it("keeps paging when the server does not report totalPages", async () => {
    axios.get.mockImplementation(async (url) => {
      const page = Number(new URL(url).searchParams.get("page"));
      return { data: { products: PAGES[page] ?? [] } };
    });
    const all = await fetchAllProducts();
    expect(all).toHaveLength(5);
  });
});
