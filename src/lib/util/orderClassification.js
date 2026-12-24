// Mirrors the backend (lib/orderClassification.js + constant/orderRules.js)
// so the cart and checkout can show the customer how their order will be
// charged. The server's /checkout/order-preview response is the authority.

export const BULK_ORDER_MIN_QUANTITY = 10;
export const BULK_ORDER_MIN_SUBTOTAL = 100000;
export const DEFAULT_ORDER_COUNTRY = "NG";

const COUNTRY_ALIASES = {
  NIGERIA: "NG",
  "UNITED KINGDOM": "GB",
  UK: "GB",
  "UNITED STATES": "US",
  USA: "US",
  "UNITED STATES OF AMERICA": "US",
  CANADA: "CA",
  GHANA: "GH",
};

export function normalizeCountry(value) {
  if (typeof value !== "string") return "";
  const raw = value.trim().toUpperCase();
  if (!raw) return "";
  if (COUNTRY_ALIASES[raw]) return COUNTRY_ALIASES[raw];
  return /^[A-Z]{2}$/.test(raw) ? raw : "";
}

export function addressCountry(address) {
  if (!address || typeof address !== "object") return DEFAULT_ORDER_COUNTRY;
  return (
    normalizeCountry(address.country) ||
    normalizeCountry(address.country_code) ||
    normalizeCountry(address.countryCode) ||
    DEFAULT_ORDER_COUNTRY
  );
}

export function classifyOrder({
  lines = [],
  subtotal,
  address,
  is_bulk = false,
} = {}) {
  const country = addressCountry(address);
  const totalQuantity = lines.reduce((sum, line) => {
    const qty = Number(line?.product_quatity ?? line?.quantity ?? 0);
    return sum + (Number.isFinite(qty) && qty > 0 ? qty : 0);
  }, 0);
  const total = Number.isFinite(Number(subtotal))
    ? Number(subtotal)
    : lines.reduce(
        (sum, line) =>
          sum + (Number(line?.unit_price) || 0) * (Number(line?.product_quatity) || 0),
        0,
      );
  const bulk =
    is_bulk === true ||
    totalQuantity >= BULK_ORDER_MIN_QUANTITY ||
    total >= BULK_ORDER_MIN_SUBTOTAL;
  const isExport = country !== DEFAULT_ORDER_COUNTRY;

  return {
    order_type: isExport ? "export" : bulk ? "bulk" : "local",
    is_bulk: bulk,
    country,
    total_quantity: totalQuantity,
  };
}

export function orderTypeInfo(orderType = "local", isBulk = false, country) {
  if (orderType === "export") {
    return {
      badge: "Export",
      title: isBulk ? "Bulk order · Export delivery" : "Export delivery",
      description: `You are paying for an export (diaspora) delivery${
        country && country !== DEFAULT_ORDER_COUNTRY ? ` to ${country}` : ""
      }. The service fee and shipping fee are charged separately.`,
    };
  }
  if (orderType === "bulk") {
    return {
      badge: "Bulk",
      title: "Bulk order · Local delivery",
      description:
        "You are paying for a bulk order delivered within Nigeria. The service fee (15% of the items subtotal) is charged separately from the delivery fee. If this is going outside Nigeria, add an international delivery address at checkout — shipping is charged separately from the service fee.",
    };
  }
  return {
    badge: "Local",
    title: "Local delivery",
    description:
      "You are paying for a local delivery within Nigeria. The service fee (15% of the items subtotal) and the delivery fee are charged separately. Sending this order outside Nigeria? Add an international delivery address at checkout.",
  };
}
