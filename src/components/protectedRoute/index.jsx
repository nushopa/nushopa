import { Outlet, Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

const CUSTOMER_ROLE = 2001;

const FullScreenLoader = () => (
  <div className="w-full h-screen flex items-center justify-center">
    <span className="cartLoader" />
  </div>
);

// The startup check couldn't reach the server. Not a logout: the cookie is
// still there, so a retry brings the customer straight back.
const ServerUnreachable = () => (
  <div className="flex h-screen w-full flex-col items-center justify-center gap-4 px-6 text-center">
    <h1 className="text-xl font-semibold">We can&apos;t reach Nushopa right now</h1>
    <p className="max-w-md text-sm text-gray-600">
      You haven&apos;t been signed out. Please check your connection and try
      again.
    </p>
    <button
      type="button"
      onClick={() => window.location.reload()}
      className="rounded-md bg-mainGreen px-5 py-2 text-white"
    >
      Try again
    </button>
  </div>
);

function ProtectedRoute() {
  const { isLoggedIn, sessionChecked, sessionError, user } = useSelector(
    (state) => state.user,
  );
  const location = useLocation();

  if (!sessionChecked) return <FullScreenLoader />;

  if (isLoggedIn && Number(user?.role) === CUSTOMER_ROLE) return <Outlet />;

  if (sessionError) return <ServerUnreachable />;

  return (
    <Navigate
      to="/sign-in"
      replace
      state={{ from: `${location.pathname}${location.search}` }}
    />
  );
}

export default ProtectedRoute;