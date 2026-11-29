import { Outlet, Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

const FullScreenLoader = () => (
  <div className="w-full h-screen flex items-center justify-center">
    <span className="cartLoader" />
  </div>
);

function ProtectedRoute() {
  const { isLoggedIn, sessionChecked } = useSelector((state) => state.user);
  const location = useLocation();

  if (!sessionChecked) {
    return <FullScreenLoader />;
  }

  // Remember the page they wanted (e.g. a product from a popup advert) so
  // sign-in can bring them back to it.
  return isLoggedIn ? (
    <Outlet />
  ) : (
    <Navigate
      to="/sign-in"
      replace
      state={{ from: `${location.pathname}${location.search}` }}
    />
  );
}

export default ProtectedRoute;
