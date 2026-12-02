import { useEffect, useState } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  useAddToCartMutation,
  useDecrementMutation,
  useDeleteSingleCartMutation,
  useIncrementMutation,
} from "../../services/cart";
import { setCartCount, setCarte } from "../../redux/cart";
import useAuth from "./useAuth";
import useStoreStatus from "./useStoreStatus";

const syncCartCount = (items, dispatch) => {
  const ids = new Set(items.map((i) => i.product_id?._id));
  dispatch(setCartCount(ids.size));
};

export default function useProductCardCart({
  _id,
  product_price,
  price_options,
  carter,
  out_of_stock,
  is_disabled,
}) {
  const baseUrl = import.meta.env.VITE_BASE_URL;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const userId = user?._id;
  const { isOpen, message: closedMessage } = useStoreStatus();

  const [addToCart] = useAddToCartMutation();
  const [increment] = useIncrementMutation();
  const [decrement] = useDecrementMutation();
  const [deleteSingleCart] = useDeleteSingleCartMutation();

  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [optionId, setOptionId] = useState(null);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [liveCart, setLiveCart] = useState(null);

  const options = price_options ?? [];
  const cart = liveCart ?? carter ?? [];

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

  const refreshCart = async () => {
    const res = await axios.get(`${baseUrl}cart/get/${userId}`);
    const items = res.data.cart ?? [];
    setLiveCart(items);
    dispatch(setCarte(items));
    syncCartCount(items, dispatch);
    return items;
  };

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
      });
      if (res.error) {
        toast.error(res.error?.data?.message || "Could not add to cart.");
        return;
      }
      await refreshCart();
    } catch (e) {
      console.error("Failed to add to cart:", e);
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handleIncrement = async () => {
    if (requireLogin() || !cartId) return;
    try {
      const res = await increment({ id: cartId });
      if (res.error) {
        toast.error(res.error?.data?.message || "Could not update your cart.");
        return;
      }
      await refreshCart();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDecrement = async () => {
    if (requireLogin() || !cartId) return;
    try {
      await decrement({ id: cartId });
      await refreshCart();
    } catch (e) {
      console.error(e);
    }
  };

  const handleRemove = async () => {
    if (requireLogin() || !cartId) return;
    setIsAddingToCart(true);
    try {
      const res = await deleteSingleCart({ id: cartId });
      if (res.data) await refreshCart();
    } catch (e) {
      console.error("Failed to remove from cart:", e);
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