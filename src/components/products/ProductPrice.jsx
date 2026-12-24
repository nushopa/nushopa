import { ChevronDownIcon } from "@heroicons/react/24/solid";
import AddCommasToNumber from "../../lib/util/addComma";

const naira = (n) => `\u20A6${AddCommasToNumber(n)}`;

export default function ProductPrice({ cart }) {
  const { options, selected, priceBounds, product_price } = cart;
  const hasOptions = options.length > 0;

  let priceText;
  if (!hasOptions) priceText = naira(product_price);
  else if (selected) priceText = naira(selected.price);
  else if (priceBounds.min === priceBounds.max)
    priceText = naira(priceBounds.min);
  else priceText = `${naira(priceBounds.min)} - ${naira(priceBounds.max)}`;

  return (
    <p className="min-w-0 truncate text-base font-bold leading-tight tracking-tight text-gray-900 md:text-lg">
      {priceText}
    </p>
  );
}

export function ProductOptions({ cart }) {
  const { options, selected, setOptionId, optionsOpen, setOptionsOpen } = cart;

  if (!options.length) return null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOptionsOpen((o) => !o)}
        aria-expanded={optionsOpen}
        aria-haspopup="listbox"
        className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
          optionsOpen
            ? "border-mainGreen bg-green-50/60"
            : selected
              ? "border-gray-200 bg-gray-50 hover:border-mainGreen/50"
              : "border-dashed border-gray-300 bg-white hover:border-mainGreen hover:bg-green-50/30"
        }`}
      >
        <span className="flex min-w-0 items-center gap-1.5">
          {selected ? (
            <span className="truncate font-medium text-gray-700">
              {selected.label}
            </span>
          ) : (
            <>
              <span className="font-medium text-gray-700">
                Choose an option
              </span>
              <span className="shrink-0 rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-500">
                {options.length}
              </span>
            </>
          )}
        </span>
        <ChevronDownIcon
          className={`h-3.5 w-3.5 shrink-0 text-gray-500 transition-transform ${
            optionsOpen ? "rotate-180 text-mainGreen" : ""
          }`}
        />
      </button>

      {optionsOpen && (
        <ul
          role="listbox"
          className="absolute left-0 right-0 top-full z-40 mt-1.5 max-h-48 overflow-y-auto rounded-xl border border-gray-200 bg-white p-1 text-xs shadow-lg"
        >
          {options.map((o) => {
            const active = selected && String(selected._id) === String(o._id);
            return (
              <li key={o._id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={Boolean(active)}
                  onClick={() => {
                    setOptionId(String(o._id));
                    setOptionsOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors ${
                    active
                      ? "bg-green-50 font-semibold text-mainGreen"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <span className="truncate">{o.label}</span>
                  <span className="shrink-0 font-semibold tabular-nums">
                    {naira(o.price)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
