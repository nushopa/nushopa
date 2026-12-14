import { describe, expect, it } from "vitest";
import { normalizeText, searchProducts, stem } from "./productSearch";

const p = (name, extra = {}) => ({
  _id: name,
  product_name: name,
  product_cat: "Vegetables",
  product_brand_name: "Farm Fresh",
  product_sub_cat: "Fresh",
  product_price: 1250,
  ...extra,
});

const catalog = [
  p("Tomato"),
  p("Tomato Paste", { product_cat: "Canned Goods" }),
  p("Cherry Tomatoes"),
  p("Pepper (Red)"),
  p("Red Onion"),
  p("Green Pepper"),
  p("Blueberries", { product_cat: "Fruits" }),
  p("Café Latte Mix", { product_cat: "Beverages" }),
  p("Brown Rice", { product_price: 5000, product_brand_name: undefined, product_sub_cat: null }),
  p("Yam", { product_price: 5 }),
];

const names = (query) => searchProducts(catalog, query).items.map((x) => x.product_name);

describe("normalizeText / stem", () => {
  it("lowercases and strips punctuation and accents", () => {
    expect(normalizeText("  Café-Latte!! ")).toBe("cafe latte");
    expect(normalizeText(null)).toBe("");
  });
  it("handles common plurals", () => {
    expect(stem("tomatoes")).toBe("tomato");
    expect(stem("berries")).toBe("berry");
    expect(stem("onions")).toBe("onion");
    expect(stem("rice")).toBe("rice");
  });
});

describe("searchProducts", () => {
  it("returns nothing for an empty or whitespace query", () => {
    expect(searchProducts(catalog, "").items).toEqual([]);
    expect(searchProducts(catalog, "   ").items).toEqual([]);
  });

  it("is case-insensitive", () => {
    expect(names("TOMATO")).toEqual(names("tomato"));
  });

  it("ranks the exact name first, then name-prefix, then the rest", () => {
    const result = names("tomato");
    expect(result[0]).toBe("Tomato");
    expect(result[1]).toBe("Tomato Paste");
    expect(result).toContain("Cherry Tomatoes");
  });

  it("matches plurals both ways", () => {
    expect(names("tomatoes")).toContain("Tomato");
    expect(names("tomato")).toContain("Cherry Tomatoes");
    expect(names("blueberry")).toEqual(["Blueberries"]);
    expect(names("onions")).toEqual(["Red Onion"]);
  });

  it("matches multiple words in any order", () => {
    expect(names("red pepper")).toEqual(["Pepper (Red)"]);
    expect(names("pepper red")).toEqual(["Pepper (Red)"]);
  });

  it("requires every word to match (no loose OR results)", () => {
    expect(names("red tomato")).toEqual([]);
  });

  it("searches category, brand and sub-category too", () => {
    expect(names("beverages")).toEqual(["Café Latte Mix"]);
    expect(names("canned")).toEqual(["Tomato Paste"]);
  });

  it("does not crash when brand or sub-category are missing", () => {
    expect(() => searchProducts(catalog, "rice")).not.toThrow();
    expect(names("rice")).toEqual(["Brown Rice"]);
  });

  it("ignores null / malformed entries in the list", () => {
    const messy = [null, undefined, "x", p("Tomato")];
    expect(searchProducts(messy, "tomato").items).toHaveLength(1);
  });

  it("does not match on price", () => {
    expect(names("5")).toEqual([]);
    expect(names("1250")).toEqual([]);
  });

  it("matches accented names with plain typing", () => {
    expect(names("cafe")).toEqual(["Café Latte Mix"]);
  });

  it("avoids noisy matches for very short queries", () => {
    // One letter must not match every word that merely contains it.
    expect(names("n")).toEqual([]);
    // But a word-start still works as the user types.
    expect(names("on")).toEqual(["Red Onion"]);
  });

  it("finds the closest products when the user makes a typo", () => {
    const res = searchProducts(catalog, "tomatto");
    expect(res.fuzzy).toBe(true);
    expect(res.items.map((x) => x.product_name)).toContain("Tomato");
  });

  it("does not return unrelated products for gibberish", () => {
    const res = searchProducts(catalog, "qwertyuiop");
    expect(res.items).toEqual([]);
    expect(res.fuzzy).toBe(false);
  });

  it("does not use fuzzy matching when there are exact results", () => {
    expect(searchProducts(catalog, "tomato").fuzzy).toBe(false);
  });
});
