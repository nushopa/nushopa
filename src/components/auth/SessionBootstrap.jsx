import { useEffect } from "react";
import { useDispatch, useStore } from "react-redux";
import { useLazyGetProfileQuery } from "../../services/api";
import { addUser, clearUser } from "../../redux/user";

const SessionBootstrap = () => {
  const dispatch = useDispatch();
  const store = useStore();
  const [getProfile] = useLazyGetProfileQuery();

  useEffect(() => {
    let active = true;
    const applyInitialSession = (user) => {
      // A login or logout may finish while the startup profile request is still
      // in flight. Do not let that stale response overwrite the newer choice.
      if (!active || store.getState().user.sessionChecked) return;
      if (user) dispatch(addUser(user));
      else dispatch(clearUser());
    };

    getProfile()
      .unwrap()
      .then((res) => applyInitialSession(res?.customer))
      .catch(() => {
        // No cookie, expired, or blacklisted — stay logged out.
        applyInitialSession(null);
      });

    return () => {
      active = false;
    };
    // This bootstrap should run once per app mount. The store and dispatch
    // references are stable for the lifetime of the app.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
};

export default SessionBootstrap;
