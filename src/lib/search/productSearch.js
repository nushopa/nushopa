/**
 * Product search: one implementation used by every search box in the app.
 *
 * Behaviour:
 *  - Case, accent and punctuation insensitive ("Tomato", "tomato", "TOMATO!").
 *  - A product is shown if it matches ANY word the user types ("red tomato"
 *    lists every red thing and every tomato). Products matching more of the
 *    words are ranked first, so "red pepper" puts "Pepper (Red)" on top.
 *  - Simple plural handling ("tomatoes" <-> "tomato", "berries" <-> "berry").
 *  - Results are ranked: exact name > name starts with > word match > partial.
 *  - Name, brand, category and sub-category are searched. Price is NOT, because
 *    typing "5" should not return every product whose price contains a 5.
 *  - Missing fields (brand / sub-category are optional) never throw.
 *  - If nothing matches, a typo-tolerant pass returns the closest products.
 */

const FIELDS = [
  { key: "product_name", weight: 10 },
  { key: "product_brand_name", weight: 4 },
  { key: "product_sub_cat", weight: 3 },
  { key: "product_cat", weight: 3 },
];

/** Lowercase, strip accents and punctuation, collapse whitespace. */
export const normalizeText = (value) =>
  String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

/** Very small English plural stemmer. Over-stripping is fine, see wordStrength. */
export const stem = (word) => {
  if (word.length <= 3) return word;
  if (word.endsWith("ies") && word.length > 4) return `${word.slice(0, -3)}y`;
  if (/(oes|ses|xes|zes|ches|shes)$/.test(word)) return word.slice(0, -2);
  if (word.endsWith("s") && !word.endsWith("ss") && !word.endsWith("us")) {
    return word.slice(0, -1);
  }
  return word;
};

const tokenize = (text) => normalizeText(text).split(" ").filter(Boolean);

/**
 * How well does one product word satisfy one query token?
 * 3 = same word, 2 = word starts with token, 1 = token inside word, 0 = no.
 * Both the raw and stemmed forms are tried so plurals match in both directions.
 */
const wordStrength = (word, token) => {
  const sWord = stem(word);
  const sToken = stem(token);
  if (word === token || sWord === sToken || sWord === token || word === sToken) {
    return 3;
  }
  if (word.startsWith(token) || sWord.startsWith(sToken)) return 2;
  // Substring matches are only trusted for tokens of 3+ characters, so that
  // typing "a" or "to" does not match half the catalogue.
  if (token.length >= 3 && (word.includes(token) || sWord.includes(sToken))) {
    return 1;
  }
  return 0;
};

const STRENGTH_FACTOR = { 3: 1, 2: 0.8, 1: 0.4 };

// Normalised words for each product, computed once per product object.
const indexCache = new WeakMap();

const indexProduct = (product) => {
  let entry = indexCache.get(product);
  if (!entry) {
    entry = {
      name: normalizeText(product.product_name),
      fields: FIELDS.map(({ key, weight }) => ({
        weight,
        words: tokenize(product[key]),
      })),
    };
    indexCache.set(product, entry);
  }
  return entry;
};

/** Score for one query token against one product (0 means "does not match"). */
const scoreToken = (entry, token) => {
  let best = 0;
  for (const { weight, words } of entry.fields) {
    for (const word of words) {
      const strength = wordStrength(word, token);
      if (strength) {
        best = Math.max(best, weight * STRENGTH_FACTOR[strength]);
      }
    }
  }
  return best;
};

// Each matched word adds this, so matching 2 of 2 words always outranks
// matching 1 of 2, whichever fields they hit.
const MATCHED_WORD_BONUS = 50;

const scoreProduct = (entry, tokens, phrase) => {
  let total = 0;
  for (const token of tokens) {
    const s = scoreToken(entry, token);
    if (s > 0) total += s + MATCHED_WORD_BONUS;
  }
  if (total === 0) return 0; // none of the words matched
  if (entry.name === phrase) total += 100;
  else if (entry.name.startsWith(phrase)) total += 40;
  else if (` ${entry.name} `.includes(` ${phrase} `)) total += 20;
  return total;
};

/** Levenshtein distance, giving up early once it exceeds `max`. */
const editDistance = (a, b, max) => {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + cost);
      rowMin = Math.min(rowMin, row[j]);
    }
    if (rowMin > max) return max + 1;
    prev = row;
  }
  return prev[b.length];
};

const allowedTypos = (token) => (token.length >= 6 ? 2 : token.length >= 4 ? 1 : 0);

const fuzzyScoreToken = (entry, token) => {
  const max = allowedTypos(token);
  if (max === 0) return 0;
  let best = 0;
  for (const { weight, words } of entry.fields) {
    for (const word of words) {
      const d = Math.min(
        editDistance(word, token, max),
        editDistance(stem(word), stem(token), max),
      );
      if (d <= max) best = Math.max(best, weight - d * 2);
    }
  }
  return best;
};

const fuzzyScoreProduct = (entry, tokens) => {
  let total = 0;
  for (const token of tokens) {
    const s = fuzzyScoreToken(entry, token);
    if (s > 0) total += s + MATCHED_WORD_BONUS;
  }
  return total;
};

const byScoreThenName = (a, b) =>
  b.score - a.score ||
  String(a.product.product_name ?? "").localeCompare(
    String(b.product.product_name ?? ""),
  );

/**
 * Search a list of products.
 * @returns {{ items: object[], fuzzy: boolean }} `fuzzy` is true when there was
 *          no exact match and the items are the closest (typo-tolerant) ones.
 */
export function searchProducts(products, query) {
  const phrase = normalizeText(query);
  const tokens = phrase ? phrase.split(" ") : [];
  if (!tokens.length || !Array.isArray(products)) {
    return { items: [], fuzzy: false };
  }

  const valid = products.filter(
    (p) => p && typeof p === "object" && !Array.isArray(p),
  );

  const exact = [];
  for (const product of valid) {
    const score = scoreProduct(indexProduct(product), tokens, phrase);
    if (score > 0) exact.push({ product, score });
  }
  if (exact.length) {
    return { items: exact.sort(byScoreThenName).map((r) => r.product), fuzzy: false };
  }

  const close = [];
  for (const product of valid) {
    const score = fuzzyScoreProduct(indexProduct(product), tokens);
    if (score > 0) close.push({ product, score });
  }
  return { items: close.sort(byScoreThenName).map((r) => r.product), fuzzy: close.length > 0 };
}