import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import Header from "../components/common/header/index.jsx";
import ScrollToTop from "../lib/util/scrollToTop.jsx";
import FloatingCart from "../components/cart/FloatingCart.jsx";
import useAuth from "../lib/hooks/useAuth.js";
import { setCarte, setCartCount } from "../redux/cart.jsx";
import { useGetCartsQuery } from "../services/cart.jsx";
import StoreClosedBanner from "../components/store/StoreClosedBanner.jsx";
import PromoPopup from "../components/ads/PromoPopup.jsx";

const MainLayout = () => {
  const location = useLocation();
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useAuth();
  const userId = user?._id;

  const { data } = useGetCartsQuery(userId, {
    skip: !isAuthenticated || !userId,
  });

  useEffect(() => {
    if (!Array.isArray(data?.cart)) return;
    const uniqueIds = new Set(
      data.cart.map((item) => item?.product_id?._id).filter(Boolean),
    );
    dispatch(setCarte(data.cart));
    dispatch(setCartCount(uniqueIds.size));
  }, [data, dispatch]);

  const noHeaderRoutes = [
    "/privacy-policy",
    "/terms-and-conditions",
    "/sign-in",
    "/sign-up",
    "/verify-otp",
    "/forgotten-password",
    "/otp-password",
    "/reset-password",
  ];
  const hideHeader = noHeaderRoutes.includes(location.pathname);
  // Popup adverts only appear on the storefront home (guest landing or the
  // signed-in store), never over auth, cart or checkout pages.
  const showPromoPopup = ["/", "/dashboard"].includes(location.pathname);

  return (
    <>
      {!hideHeader && <Header />}
      {!hideHeader && <StoreClosedBanner />}
      <ScrollToTop />
      <FloatingCart />
      <Outlet />
      {showPromoPopup && <PromoPopup />}
    </>
  );
};

export default MainLayout;
