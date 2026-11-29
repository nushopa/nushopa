import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { ChevronDownIcon } from "@heroicons/react/24/outline";
import { useAddIngredientListToCartMutation } from "../../services/cart";
import useStoreStatus from "../../lib/hooks/useStoreStatus";
import { itemProblem, naira } from "./helpers";

/**
 * One admin-built ingredient list. Tap to open the full list; Continue puts
 * everything in the cart, where quantities can still be changed.
 */
export default function IngredientListCard({ list, defaultOpen = false }) {
  const navigate = useNavigate();
  const { isOpen: storeOpen, message: closedMessage } = useStoreStatus();
  const [addToCart, { isLoading }] = useAddIngredientListToCartMutation();
  const [open, setOpen] = useState(defaultOpen);

  const orderable = list.items.filter((i) => !itemProblem(i));
  const orderableTotal = orderable.reduce((sum, i) => sum + i.line_total, 0);

  const handleContinue = async () => {
    try {
      const res = await addToCart(list._id).unwrap();
      toast.success(res?.message || "Added to your cart.");
      (res?.skipped || []).forEach((s) =>
        toast.info(`${s.name} wasn't added: ${s.reason}.`),
      );
      navigate("/cart");
    } catch (err) {
      toast.error(err?.data?.message || "Could not add this list to your cart.");
    }
  };

  return (
    <li className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-gray-50"
      >
        <span className="min-w-0">
          <span className="block truncate font-semibold text-gray-900">{list.name}</span>
          {list.description && (
            <span className="mt-0.5 line-clamp-2 block text-xs text-gray-500">
              {list.description}
            </span>
          )}
          <span className="mt-2 block text-xs text-gray-600">
            {list.item_count} item{list.item_count === 1 ? "" : "s"} ·{" "}
            <span className="font-semibold text-mainGreen">{naira(list.estimated_total)}</span>
          </span>
        </span>
        <ChevronDownIcon
          className={`h-5 w-5 shrink-0 text-gray-500 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="border-t">
          <ul className="divide-y px-4">
            {list.items.map((item) => {
              const problem = itemProblem(item);
              return (
                <li
                  key={String(item.product_id)}
                  className={`flex items-center gap-3 py-3 ${problem ? "opacity-60" : ""}`}
                >
                  {item.product?.product_image && (
                    <img
                      src={item.product.product_image}
                      alt=""
                      className="h-12 w-12 rounded object-cover"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-gray-900">
                      {item.product?.product_name ?? "Removed product"}
                    </p>
                    <p className="text-xs text-gray-500">
                      {item.quantity} × {item.product ? naira(item.product.product_price) : "—"}
                      {problem && <span className="ml-2 text-red-600">{problem}</span>}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-gray-900">
                    {problem ? "—" : naira(item.line_total)}
                  </p>
                </li>
              );
            })}
          </ul>

          <div className="border-t bg-gray-50 p-4">
            <div className="mb-3 flex justify-between text-sm">
              <span className="text-gray-600">
                {orderable.length} of {list.items.length} item
                {list.items.length === 1 ? "" : "s"} available
              </span>
              <span className="font-semibold">{naira(orderableTotal)}</span>
            </div>
            {!storeOpen && (
              <p role="alert" className="mb-3 rounded bg-red-50 px-3 py-2 text-sm text-red-700">
                <strong>Market closed.</strong> {closedMessage}
              </p>
            )}
            <p className="mb-3 text-xs text-gray-500">
              Continue adds these to your cart, where you can still change quantities or
              remove items.
            </p>
            <button
              type="button"
              onClick={handleContinue}
              disabled={isLoading || !storeOpen || orderable.length === 0}
              className="h-11 w-full rounded-lg bg-mainGreen text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isLoading ? "Adding…" : "Continue"}
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
