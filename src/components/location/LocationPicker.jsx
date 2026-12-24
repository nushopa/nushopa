import { useEffect, useRef, useState } from "react";
import {
  ArrowPathIcon,
  MapPinIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import {
  clearClientLocation,
  describeCoordinates,
  getBrowserLocation,
  setClientLocation,
  useClientLocation,
} from "../../lib/location/clientLocation";

const PROMPT_KEY = "nushopa:location-prompt-dismissed";

const isPromptDismissed = () => {
  try {
    return sessionStorage.getItem(PROMPT_KEY) === "1";
  } catch {
    return false;
  }
};
const markPromptDismissed = () => {
  try {
    sessionStorage.setItem(PROMPT_KEY, "1");
  } catch {
    /* ignore */
  }
};

const GEO_ERRORS = {
  1: "Location access was denied. Allow location access in your browser, or enter your location manually.",
  2: "We couldn't determine your location right now. Please enter it manually.",
  3: "Getting your location took too long. Try again or enter it manually.",
};

export default function LocationPicker() {
  const location = useClientLocation();
  const [open, setOpen] = useState(false);
  const [manual, setManual] = useState("");
  const [locating, setLocating] = useState(false);
  const [message, setMessage] = useState("");
  const inputRef = useRef(null);
  const autoPrompted = useRef(false);

  const close = () => {
    setOpen(false);
    if (!location) markPromptDismissed();
  };

  // First visit with no saved location: ask once per browser session.
  useEffect(() => {
    if (autoPrompted.current) return;
    autoPrompted.current = true;
    if (!location && !isPromptDismissed()) setOpen(true);
  }, [location]);

  useEffect(() => {
    if (!open) return undefined;
    setMessage("");
    setManual(location?.source === "manual" ? location.label : "");
    const onKey = (event) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    const timer = setTimeout(() => inputRef.current?.focus(), 50);
    return () => {
      window.removeEventListener("keydown", onKey);
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const useGeo = async () => {
    setMessage("");
    setLocating(true);
    try {
      const { lat, lng } = await getBrowserLocation();
      let label = "Current location";
      try {
        const place = await describeCoordinates(lat, lng);
        if (place) label = place;
      } catch {
        /* keep the generic label; the coordinates are still saved */
      }
      setClientLocation({ label, lat, lng, source: "geo" });
      setOpen(false);
    } catch (error) {
      setMessage(GEO_ERRORS[error?.code] || GEO_ERRORS[2]);
    } finally {
      setLocating(false);
    }
  };

  const submitManual = (event) => {
    event.preventDefault();
    const label = manual.trim();
    if (!label) return;
    setClientLocation({ label, source: "manual" });
    setOpen(false);
  };

  const remove = () => {
    clearClientLocation();
    setOpen(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title={location?.label || "Set your delivery location"}
        aria-label={
          location
            ? `Delivery location: ${location.label}. Change location`
            : "Set your delivery location"
        }
        className="flex min-w-0 items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 sm:px-3 sm:text-sm"
      >
        <MapPinIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="max-w-[6.5rem] truncate sm:max-w-[11rem]">
          {location ? location.label : "Set location"}
        </span>
      </button>

      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close location dialog"
            onClick={close}
            className="absolute inset-0 cursor-default bg-black/50"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="location-dialog-title"
            className="relative w-full max-w-md rounded-2xl bg-white p-5 text-gray-900 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-mainGreen/10 text-mainGreen">
                  <MapPinIcon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 id="location-dialog-title" className="font-workSans text-lg font-semibold">
                    Delivery location
                  </h2>
                  <p className="text-xs text-gray-500">
                    So we can show what&apos;s available near you.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="rounded-full p-1.5 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-800"
              >
                <XMarkIcon className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {location && (
              <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-[#F3F6F1] px-3 py-2 text-sm">
                <span className="min-w-0">
                  <span className="block text-xs text-gray-500">Current location</span>
                  <span className="block truncate font-medium text-gray-900" title={location.label}>
                    {location.label}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={remove}
                  className="shrink-0 text-xs font-medium text-red-600 underline hover:text-red-700"
                >
                  Remove
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={useGeo}
              disabled={locating}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-mainGreen px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1f5e3a] disabled:cursor-wait disabled:opacity-60"
            >
              {locating ? (
                <>
                  <ArrowPathIcon className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Getting your location…
                </>
              ) : (
                <>
                  <MapPinIcon className="h-4 w-4" aria-hidden="true" />
                  Use my current location
                </>
              )}
            </button>

            {message && (
              <p role="alert" className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                {message}
              </p>
            )}

            <div className="my-4 flex items-center gap-3 text-xs text-gray-400">
              <span className="h-px flex-1 bg-gray-200" />
              or enter it manually
              <span className="h-px flex-1 bg-gray-200" />
            </div>

            <form onSubmit={submitManual} className="flex flex-col gap-2">
              <label htmlFor="manual-location" className="text-sm font-medium text-gray-700">
                Your city, area or address
              </label>
              <div className="flex gap-2">
                <input
                  ref={inputRef}
                  id="manual-location"
                  type="text"
                  value={manual}
                  maxLength={120}
                  onChange={(event) => setManual(event.target.value)}
                  placeholder="e.g. Egbeda, Lagos"
                  className="h-11 min-w-0 flex-1 rounded-xl border border-gray-300 px-3 text-sm outline-none focus:border-mainGreen"
                />
                <button
                  type="submit"
                  disabled={!manual.trim() || locating}
                  className="h-11 shrink-0 rounded-xl border border-mainGreen px-4 text-sm font-semibold text-mainGreen transition-colors hover:bg-mainGreen hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
