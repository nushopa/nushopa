// Resolves the option a cart row refers to, using the populated product.
const findOption = (item) =>
  item?.price_option_id
    ? item.product_id?.price_options?.find(
        (o) => String(o._id) === String(item.price_option_id),
      )
    : null;

// Live option price first (so admin price changes show up), then the
// snapshot saved on the row, then the product's base price.
export const unitPrice = (item) =>
  Number(
    findOption(item)?.price ??
      item?.unit_price ??
      item?.product_id?.product_price ??
      0,
  );

export const optionLabel = (item) =>
  findOption(item)?.label ?? item?.price_option_label ?? "";

// A cart line is product + option, so 2kg and 10kg stay separate lines.
export const lineKey = (item) =>
  `${item.product_id?._id}:${item.price_option_id ?? ""}`;