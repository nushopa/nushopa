import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  useAddToCartMutation,
  useDecrementMutation,
  useDeleteSingleCartMutation,
  useGetCartsQuery,
  useIncrementMutation,
} from "../../services/cart";
import useAuth from "./useAuth";
import useStoreStatus from "./useStoreStatus";

export default function useProductCardCart({
  _id,
  product_price,
  price_options,
  product_image,
  product_name,
  carter,
  out_of_stock,
  is_disabled,
}) {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const userId = user?._id;
  const { isOpen, message: closedMessage } = useStoreStatus();

  const { data: cartData } = useGetCartsQuery(userId, {
    skip: !isAuthenticated || !userId,
  });
  const [addToCart] = useAddToCartMutation();
  const [increment] = useIncrementMutation();
  const [decrement] = useDecrementMutation();
  const [deleteSingleCart] = useDeleteSingleCartMutation();

  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [optionId, setOptionId] = useState(null);
  const [optionsOpen, setOptionsOpen] = useState(false);

  const options = price_options ?? [];
  const cart = cartData?.cart ?? carter ?? [];

  // Only an explicit choice counts: no silent default to the cheapest.
  const selected = options.find((o) => String(o._id) === optionId) ?? null;

  // Price range shown until an option is picked.
  const prices = options.map((o) => o.price);
  const priceBounds = options.length
    ? { min: Math.min(...prices), max: Math.max(...prices) }
    : { min: product_price, max: product_price };

  // If this product is already in the cart with an option, show that option.
  useEffect(() => {
    if (optionId || !options.length) return;
    const inCart = cart.find(
      (i) =>
        i.product_id?._id === _id &&
        options.some((o) => String(o._id) === String(i.price_option_id)),
    );
    if (inCart) setOptionId(String(inCart.price_option_id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cart, _id]);

  // Cart row for this product (and the selected option, if it has options).
  const cartItem = cart.find(
    (i) =>
      i.product_id?._id === _id &&
      (options.length === 0 ||
        (selected && String(i.price_option_id) === String(selected._id))),
  );

  const showQuantityDiv = Boolean(cartItem);
  const cartId = cartItem?._id ?? null;
  const productQuantity = cartItem?.product_quatity ?? 1;
  const canOrder = isOpen && !is_disabled;

  const requireLogin = () => {
    if (isAuthenticated) return false;
    navigate("/sign-in");
    return true;
  };

  const handleAdd = async () => {
    if (requireLogin()) return;
    if (out_of_stock) return;
    if (!isOpen) {
      toast.info(closedMessage);
      return;
    }
    if (is_disabled) {
      toast.info("This product is currently unavailable for ordering.");
      return;
    }
    if (options.length && !selected) {
      setOptionsOpen(true);
      toast.info("Choose a size/option first.");
      return;
    }

    setIsAddingToCart(true);
    try {
      const res = await addToCart({
        customer_id: userId,
        product_id: _id,
        ...(selected ? { price_option_id: selected._id } : {}),
        product: {
          _id,
          product_name,
          product_image,
          product_price,
          price_options: options,
        },
        unit_price: selected?.price ?? product_price,
        price_option_label: selected?.label,
      });
      if (res.error) {
        toast.error(res.error?.data?.message || "Could not add to cart.");
      }
    } catch (e) {
      console.error("Failed to add to cart:", e);
      toast.error("Could not add to cart.");
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handleIncrement = async () => {
    if (requireLogin() || !cartId) return;
    setIsAddingToCart(true);
    try {
      const res = await increment({ id: cartId });
      if (res.error) {
        toast.error(res.error?.data?.message || "Could not update your cart.");
      }
    } catch (e) {
      console.error(e);
      toast.error("Could not update your cart.");
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handleDecrement = async () => {
    if (requireLogin() || !cartId) return;
    setIsAddingToCart(true);
    try {
      const res = await decrement({ id: cartId });
      if (res.error) {
        toast.error(res.error?.data?.message || "Could not update your cart.");
      }
    } catch (e) {
      console.error(e);
      toast.error("Could not update your cart.");
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handleRemove = async () => {
    if (requireLogin() || !cartId) return;
    setIsAddingToCart(true);
    try {
      const res = await deleteSingleCart({ id: cartId });
      if (res.error) {
        toast.error(res.error?.data?.message || "Could not remove from cart.");
      }
    } catch (e) {
      console.error("Failed to remove from cart:", e);
      toast.error("Could not remove from cart.");
    } finally {
      setIsAddingToCart(false);
    }
  };

  return {
    options,
    selected,
    setOptionId,
    optionsOpen,
    setOptionsOpen,
    priceBounds,
    product_price,
    showQuantityDiv,
    productQuantity,
    isAddingToCart,
    canOrder,
    isOpen,
    handleAdd,
    handleIncrement,
    handleDecrement,
    handleRemove,
  };
}