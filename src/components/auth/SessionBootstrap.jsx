import { useEffect } from "react";
import { useDispatch, useStore } from "react-redux";
import { useLazyGetProfileQuery } from "../../services/api";
import { addUser, clearUser, sessionCheckFailed } from "../../redux/user";
import { setUnauthorizedHandler } from "../../lib/axiosClient";
import { handleUnauthorized } from "../../lib/sessionGuard";

const CUSTOMER_ROLE = 2001;
// Waits between attempts when the server can't be reached or errors
// (a sleeping free-tier host takes ~30s). About 30s in total.
const RETRY_DELAYS_MS = [1000, 2000, 3000, 5000, 8000, 10000];
// Only these mean "the server looked and there is no usable session".
const NO_SESSION_STATUSES = new Set([401, 403, 404]);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const SessionBootstrap = () => {
  const dispatch = useDispatch();
  const store = useStore();
  const [getProfile] = useLazyGetProfileQuery();

  // Let axios-based calls report a rejected session too.
  useEffect(() => {
    setUnauthorizedHandler(() => handleUnauthorized(store));
    return () => setUnauthorizedHandler(null);
  }, [store]);

  useEffect(() => {
    let active = true;

    const applyInitialSession = (apply) => {
      // A login/logout may finish while this request is in flight; don't let
      // the stale response overwrite it.
      if (!active || store.getState().user.sessionChecked) return;
      apply();
    };

    const run = async () => {
      for (let attempt = 0; ; attempt += 1) {
        try {
          const res = await getProfile().unwrap();
          const user = res?.customer;
          // The cookie host is shared by all portals; only customers belong
          // in the storefront session.
          applyInitialSession(() =>
            user && Number(user.role) === CUSTOMER_ROLE
              ? dispatch(addUser(user))
              : dispatch(clearUser()),
          );
          return;
        } catch (err) {
          if (NO_SESSION_STATUSES.has(err?.status)) {
            applyInitialSession(() => dispatch(clearUser()));
            return;
          }
          // Network error, timeout, 5xx: unknown. Don't sign out; retry.
          if (!active) return;
          if (attempt >= RETRY_DELAYS_MS.length) {
            applyInitialSession(() => dispatch(sessionCheckFailed()));
            return;
          }
          await sleep(RETRY_DELAYS_MS[attempt]);
          if (!active) return;
        }
      }
    };

    run();

    return () => {
      active = false;
    };
    // Runs once per app mount; store/dispatch are stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
};

export default SessionBootstrap;