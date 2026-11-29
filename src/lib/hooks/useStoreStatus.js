import { useGetStoreStatusQuery } from "../../services/api";

export const DEFAULT_CLOSED_MESSAGE =
  "The market is currently closed. Please check back soon.";

const POLL_MS = 30 * 1000;

/**
 * Whether customers can currently order. The admin can close the market at
 * any time, so this re-checks every 30s and when the tab regains focus.
 *
 * If the status can't be loaded we treat the market as open: the server
 * rejects orders while it is closed, so this only affects the messaging and
 * we never lock customers out because of a failed status request.
 */
export default function useStoreStatus() {
  const { data, isLoading } = useGetStoreStatusQuery(undefined, {
    pollingInterval: POLL_MS,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });

  const isOpen = data ? data.is_open !== false : true;
  return {
    isOpen,
    isLoading,
    message: isOpen ? "" : data?.message || DEFAULT_CLOSED_MESSAGE,
  };
}
