import { toast } from "react-toastify";
import { clearUser } from "../redux/user";
import { API_BASE_URL } from "./apiBase";

let inflight = null;

export function handleUnauthorized(store) {
  if (!store.getState().user?.isLoggedIn) return Promise.resolve();
  if (inflight) return inflight;

  inflight = (async () => {
    try {
      const res = await fetch(`${API_BASE_URL}profile`, {
        credentials: "include",
      });
      if (res.status === 401 && store.getState().user?.isLoggedIn) {
        store.dispatch(clearUser());
        toast.info("Your session has expired. Please sign in again.", {
          toastId: "session-expired",
        });
      }
    } catch {
      // Offline / server asleep: not evidence that the session ended.
    } finally {
      inflight = null;
    }
  })();
  return inflight;
}