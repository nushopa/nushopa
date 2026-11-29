import useStoreStatus from "../../lib/hooks/useStoreStatus";

/**
 * Full-width notice shown across the customer app while the admin has the
 * market closed. Renders nothing when the market is open.
 */
const StoreClosedBanner = () => {
  const { isOpen, message } = useStoreStatus();
  if (isOpen) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="w-full bg-red-600 px-4 py-2.5 text-center text-sm font-medium text-white font-workSans"
    >
      <span className="font-semibold">Market closed.</span> {message}
    </div>
  );
};

export default StoreClosedBanner;
