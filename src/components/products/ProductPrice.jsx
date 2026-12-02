import { Typography } from "@material-tailwind/react";
import { ChevronDownIcon } from "@heroicons/react/24/solid";
import AddCommasToNumber from "../../lib/util/addComma";

const naira = (n) => `\u20A6${AddCommasToNumber(n)}`;

export default function ProductPrice({ cart }) {
  const {
    options,
    selected,
    setOptionId,
    optionsOpen,
    setOptionsOpen,
    priceBounds,
    product_price,
  } = cart;
  const hasOptions = options.length > 0;

  let priceText;
  if (!hasOptions) priceText = naira(product_price);
  else if (selected) priceText = naira(selected.price);
  else if (priceBounds.min === priceBounds.max)
    priceText = naira(priceBounds.min);
  else priceText = `${naira(priceBounds.min)} - ${naira(priceBounds.max)}`;

  return (
    <div className="min-w-0">
      <Typography className="font-bold text-lg">{priceText}</Typography>

      {hasOptions && (
        <>
          <button
            type="button"
            onClick={() => setOptionsOpen((o) => !o)}
            aria-expanded={optionsOpen}
            className="mt-1 flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700"
          >
            {selected ? (
              <>
                <span className="font-semibold text-gray-700">
                  {naira(selected.price)}
                </span>
                <span>{selected.label}</span>
              </>
            ) : (
              `Options: ${options.length}`
            )}
            <ChevronDownIcon
              className={`h-3.5 w-3.5 transition-transform ${
                optionsOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {optionsOpen && (
            <ul className="mt-2 max-h-40 overflow-y-auto rounded-lg border border-gray-200 bg-white text-sm shadow-sm">
              {options.map((o) => {
                const active =
                  selected && String(selected._id) === String(o._id);
                return (
                  <li key={o._id}>
                    <button
                      type="button"
                      onClick={() => {
                        setOptionId(String(o._id));
                        setOptionsOpen(false);
                      }}
                      className={`flex w-full items-center justify-between gap-3 px-3 py-2 text-left hover:bg-gray-50 ${
                        active ? "bg-green-50 font-semibold text-green-800" : ""
                      }`}
                    >
                      <span>{naira(o.price)}</span>
                      <span>{o.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
}