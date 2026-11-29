export const naira = (value) => `₦${Number(value || 0).toLocaleString("en-NG")}`;

/** Why a saved-list item can't be ordered right now (or null if it can). */
export const itemProblem = (item) => {
  const p = item.product;
  if (!p) return "No longer available";
  if (p.is_disabled) return "Currently unavailable";
  if (p.out_of_stock || p.product_total <= 0) return "Out of stock";
  return null;
};
