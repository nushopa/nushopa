import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import useStoreStatus from "../../lib/hooks/useStoreStatus";
import { GlobeAltIcon, XMarkIcon } from "@heroicons/react/24/outline";
import AddCommasToNumber from "../../lib/util/addComma";
import { unitPrice, optionLabel, lineKey } from "../../lib/util/cartItem";
import {
  useGetCartsQuery,
  useIncrementMutation,
  useDecrementMutation,
  useDeleteSingleCartMutation,
} from "../../services/cart";
import DeleteIcon from "../icons/deleteIcon";
import FloatingButton from "./FloatingButton";
import { BsFillBasketFill } from "react-icons/bs";
import useAuth from "../../lib/hooks/useAuth";
import useEstimatedDeliveryFee from "../../lib/hooks/useEstimatedDeliveryFee";
import OrderTypeNotice from "../order/OrderTypeNotice";
import { classifyOrder } from "../../lib/util/orderClassification";
import {
  MIN_ORDER_SUBTOTAL,
  calcServiceCharge,
  amountToMinimum,
  meetsMinimumOrder,
} from "../../lib/util/orderRules";
import { GoArrowRight } from "react-icons/go";

const FloatingCart = () => {
  const { isAuthenticated, user } = useAuth();
  const userId = user?._id;

  const [isOpen, setIsOpen] = useState(false);
  const [removingId, setRemovingId] = useState(null);

  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isStorefront = pathname === "/" || pathname === "/dashboard";
  const position = isStorefront
    ? "bottom-24 left-4 md:bottom-32 md:right-6 md:left-auto"
    : "bottom-20 left-4 md:bottom-32 md:right-6 md:left-auto";

  const { data, isFetching } = useGetCartsQuery(userId, {
    skip: !isAuthenticated || !userId,
  });
  const carts = data?.cart ?? [];

  const [increment] = useIncrementMutation();
  const [decrement] = useDecrementMutation();
  const [deleteCart] = useDeleteSingleCartMutation();
  const configuredDeliveryFee = useEstimatedDeliveryFee(isOpen ? 1 : 0);

  const cartCount = useSelector((state) => state.carte.cartCount);
  const { isOpen: marketOpen, message: closedMessage } = useStoreStatus();
  const disabledItems = carts.filter((i) => i.product_id?.is_disabled);
  const cannotCheckout = !marketOpen || disabledItems.length > 0;

  if (!isAuthenticated) return null;

  // One line per product + option.
  const getUniqueLines = (cartItems) => {
    const unique = [];
    const seen = new Set();
    cartItems.forEach((item) => {
      if (!item.product_id?._id) return;
      const key = lineKey(item);
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(item);
      }
    });
    return unique;
  };

  const uniqueItems = getUniqueLines(carts);

  const subtotal = carts.reduce(
    (total, item) => total + (unitPrice(item) * item.product_quatity || 0),
    0,
  );
  const serviceCharges = calcServiceCharge(subtotal);
  const belowMinimum = !meetsMinimumOrder(subtotal);
  const deliveryFee = configuredDeliveryFee ?? 0;
  const total = subtotal + deliveryFee + serviceCharges;
  const cartClassification = classifyOrder({
    lines: carts.map((item) => ({
      product_quatity: item.product_quatity,
      unit_price: unitPrice(item),
    })),
    subtotal,
  });

  const handleClose = () => setIsOpen(false);

  const handleRemoveItem = async (cartItemId) => {
    setRemovingId(cartItemId);
    try {
      const response = await deleteCart({ id: cartItemId });
      if (response.error) {
        toast.error(
          response.error?.data?.message || "Could not remove from cart.",
        );
      }
      // No manual refetch needed: invalidatesTags handles it.
    } catch (error) {
      console.error("Error removing item:", error);
      toast.error("Could not remove from cart.");
    } finally {
      setRemovingId(null);
    }
  };

  const handleIncrement = async (productId) => {
    try {
      const res = await increment({ id: productId });
      if (res?.error) {
        toast.error(res.error?.data?.message || "Could not update your cart.");
      }
    } catch (error) {
      console.error("Error incrementing:", error);
      toast.error("Could not update your cart.");
    }
  };

  const handleDecrement = async (productId) => {
    try {
      const res = await decrement({ id: productId });
      if (res?.error) {
        toast.error(res.error?.data?.message || "Could not update your cart.");
      }
    } catch (error) {
      console.error("Error decrementing:", error);
      toast.error("Could not update your cart.");
    }
  };

  return (
    <>
      <FloatingButton
        onClick={() => setIsOpen(true)}
        badgeCount={cartCount}
        icon={<BsFillBasketFill className="h-8 w-8" />}
        position={position}
        ariaLabel="Open cart"
      />

      {isOpen && (
        <div className="fixed inset-0 z-[60] flex justify-end">
          <div className="absolute inset-0 bg-black/60" onClick={handleClose} />

          <div className="relative h-full w-full max-w-md bg-white shadow-2xl flex flex-col overflow-hidden">
            {/* Header */}
            <div className="px-4 py-3 border-b flex items-center justify-between bg-white">
              <div className="flex items-center gap-2">
                <BsFillBasketFill className="h-5 w-5 text-mainGreen" />
                <h2 className="text-lg font-semibold text-gray-800">My Cart</h2>
                {uniqueItems.length > 0 && (
                  <span className="text-xs text-gray-500">
                    ({uniqueItems.length})
                  </span>
                )}
              </div>
              <button
                onClick={handleClose}
                className="p-1.5 hover:bg-gray-100 rounded-full transition-colors"
              >
                <XMarkIcon className="h-5 w-5 text-gray-600" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {isFetching && uniqueItems.length === 0 ? (
                <div className="h-full flex items-center justify-center">
                  <span className="cartLoader"></span>
                </div>
              ) : uniqueItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-12">
                  <img
                    src="https://res.cloudinary.com/phantom1245/image/upload/v1703979330/farm2home/9960436-removebg-preview_qeehze.png"
                    alt="Empty cart"
                    className="h-40 mb-6"
                  />
                  <p className="text-xl font-medium text-gray-700 mb-2">
                    Your cart is empty
                  </p>
                  <button
                    onClick={() => {
                      handleClose();
                      navigate("/");
                    }}
                    className="mt-6 px-8 py-3 bg-mainGreen text-white rounded-xl hover:bg-green-700"
                  >
                    Start Shopping
                  </button>
                </div>
              ) : (
                uniqueItems.map((item) => {
                  const price = unitPrice(item);
                  const label = optionLabel(item);

                  return (
                    <div
                      key={item._id}
                      className="flex gap-3 border-b border-gray-200 pb-3 last:border-b-0 last:pb-0"
                    >
                      <div className="w-16 h-16 flex-shrink-0 rounded-md overflow-hidden">
                        <img
                          src={item.product_id.product_image}
                          alt={item.product_id.product_name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-mainGreen capitalize leading-snug">
                            {item.product_id.product_name}
                          </h3>
                          <button
                            onClick={() => handleRemoveItem(item._id)}
                            disabled={removingId === item._id}
                            className="flex-shrink-0 rounded-full p-0.5 transition-colors hover:bg-red-50 disabled:opacity-40 [&_svg]:h-4 [&_svg]:w-4"
                            title="Remove item"
                          >
                            {removingId === item._id ? (
                              <svg
                                className="animate-spin h-3.5 w-3.5 text-red-400"
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                              >
                                <circle
                                  className="opacity-25"
                                  cx="12"
                                  cy="12"
                                  r="10"
                                  stroke="currentColor"
                                  strokeWidth="4"
                                />
                                <path
                                  className="opacity-75"
                                  fill="currentColor"
                                  d="M4 12a8 8 0 018-8v8z"
                                />
                              </svg>
                            ) : (
                              <DeleteIcon />
                            )}
                          </button>
                        </div>
                        <p className="mt-0.5 text-xs text-gray-600">
                          ₦{AddCommasToNumber(price)}
                        </p>
                        {label && (
                          <span className="mt-0.5 inline-block rounded-full bg-green-50 px-1.5 py-0.5 text-[11px] font-medium text-green-800">
                            {label}
                          </span>
                        )}
                        <div className="mt-2 flex items-center justify-between">
                          <div className="flex items-center">
                            <button
                              onClick={() => handleDecrement(item._id)}
                              className="rounded-md bg-mainGreen px-2 py-0.5 text-sm text-white"
                            >
                              -
                            </button>
                            <span className="px-2 py-0.5 text-sm font-medium text-neutral-500">
                              {item.product_quatity}
                            </span>
                            <button
                              onClick={() => handleIncrement(item._id)}
                              className="rounded-md bg-mainGreen px-2 py-0.5 text-sm text-white"
                            >
                              +
                            </button>
                          </div>
                          <span className="text-sm font-semibold">
                            ₦{AddCommasToNumber(price * item.product_quatity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            {uniqueItems.length > 0 && (
              <div className="border-t p-4 bg-white space-y-2.5">
                <div className="flex justify-between text-sm text-gray-700">
                  <span>Subtotal</span>
                  <span>₦{AddCommasToNumber(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-700">
                  <span>Delivery Fee</span>
                  <span>
                    {configuredDeliveryFee === null
                      ? "At checkout"
                      : `₦${AddCommasToNumber(deliveryFee)}`}
                  </span>
                </div>
                <div className="flex justify-between text-sm text-gray-700">
                  <span> Service Charges</span>
                  <span>₦{AddCommasToNumber(serviceCharges)}</span>
                </div>
                {cartClassification.is_bulk && (
                  <OrderTypeNotice
                    orderType={cartClassification.order_type}
                    isBulk={cartClassification.is_bulk}
                    country={cartClassification.country}
                    compact
                  />
                )}
                <div className="rounded-lg border border-mainGreen/30 bg-green-50 p-2.5">
                  <div className="flex justify-between gap-2">
                    <div className="flex items-center gap-1">
                      <GlobeAltIcon className="mt-0.5 h-4 w-4 shrink-0 text-mainGreen" />
                    <p className="text-xs font-semibold text-mainGreen">
                      Shipping to another country?
                    </p>
                    </div>
                    
                    <button
                      type="button"
                      onClick={() => {
                        handleClose();
                        navigate("/checkout?ship=international");
                      }}
                      className="mt-2 rounded-md border border-mainGreen bg-white px-2.5 py-1.5 text-xs font-medium text-mainGreen transition hover:bg-green-100"
                    >
                      <GoArrowRight />
                    </button>
                    
                  </div>
                  <p className="mt-0.5 text-[11px] leading-snug text-gray-600">
                    Add the recipient&apos;s international address at checkout.
                    Export shipping is charged by weight.
                  </p>
                </div>
                <div className="flex justify-between border-t pt-2 text-base font-semibold">
                  <span className="text-gray-800">Total</span>
                  <span>₦{AddCommasToNumber(total)}</span>
                </div>
                {!marketOpen && (
                  <p
                    role="alert"
                    className="rounded-lg bg-red-50 px-2.5 py-2 text-xs text-red-700"
                  >
                    <strong>Market closed.</strong> {closedMessage}
                  </p>
                )}
                {marketOpen && disabledItems.length > 0 && (
                  <p
                    role="alert"
                    className="rounded-lg bg-amber-50 px-2.5 py-2 text-xs text-amber-800"
                  >
                    Some items are currently unavailable. Remove them to
                    checkout.
                  </p>
                )}
                {belowMinimum && (
                  <p
                    role="alert"
                    className="rounded-lg bg-amber-50 px-2.5 py-2 text-xs text-amber-800"
                  >
                    Minimum order is ₦{AddCommasToNumber(MIN_ORDER_SUBTOTAL)}.
                    Add{" "}
                    <strong>
                      ₦{AddCommasToNumber(amountToMinimum(subtotal))}
                    </strong>{" "}
                    more to checkout.
                  </p>
                )}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() => {
                      handleClose();
                      navigate("/cart");
                    }}
                    className="rounded-lg border-2 border-mainGreen py-2.5 text-sm font-medium text-mainGreen transition hover:bg-green-50"
                  >
                    View Full Cart
                  </button>
                  <button
                    onClick={() => {
                      handleClose();
                      navigate("/checkout");
                    }}
                    disabled={cannotCheckout}
                    className="rounded-lg bg-mainGreen py-2.5 text-sm font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Checkout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default FloatingCart;
