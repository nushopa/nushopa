import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MdChevronLeft, MdChevronRight, MdClose } from "react-icons/md";
import { useGetAdvertsQuery } from "../../services/api";

const STORAGE_KEY = "nushopa:promo-dismissed";
const SHOW_DELAY_MS = 1200;

// sessionStorage can throw (private mode, blocked cookies) — never let that
// break the page.
const readDismissed = () => {
  try {
    return sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};
const writeDismissed = (value) => {
  try {
    sessionStorage.setItem(STORAGE_KEY, value);
  } catch {
    /* ignore */
  }
};

/**
 * Popup shown on the storefront with the admin's promotion adverts.
 *  - closes with the X button, the backdrop, or Escape
 *  - tapping the advert opens the product it is linked to (if any)
 *  - stays closed for the rest of the browser session once dismissed, and
 *    comes back automatically when the admin uploads a new advert
 */
const PromoPopup = () => {
  const navigate = useNavigate();
  const { data } = useGetAdvertsQuery("promotion");
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const closeRef = useRef(null);

  const ads = useMemo(
    () =>
      (Array.isArray(data) ? data : [])
        .filter((ad) => ad?.imageUrl)
        .map((ad) => ({
          id: ad._id,
          src: ad.imageUrl,
          title: ad.title || "Promotion",
          // product_id is populated by the API; null when nothing is linked.
          productId: ad.product_id?._id || null,
        })),
    [data],
  );

  // Changes whenever the set of adverts changes, so a new upload re-shows it.
  const signature = useMemo(() => ads.map((a) => a.id).join(","), [ads]);

  useEffect(() => {
    if (!signature || readDismissed() === signature) {
      setOpen(false);
      return undefined;
    }
    const timer = setTimeout(() => {
      setIndex(0);
      setOpen(true);
    }, SHOW_DELAY_MS);
    return () => clearTimeout(timer);
  }, [signature]);

  const dismiss = useCallback(() => {
    writeDismissed(signature);
    setOpen(false);
  }, [signature]);

  // Escape to close, lock page scroll, and move focus into the dialog.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, dismiss]);

  if (!open || ads.length === 0) return null;

  const current = ads[Math.min(index, ads.length - 1)];
  const many = ads.length > 1;
  const go = (delta) =>
    setIndex((i) => (i + delta + ads.length) % ads.length);

  const openProduct = () => {
    if (!current.productId) return;
    dismiss();
    navigate(`/product/${current.productId}`);
  };

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/60 p-4"
      onClick={dismiss}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={current.title}
        className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={dismiss}
          aria-label="Close advert"
          className="absolute right-2 top-2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <MdClose size={22} />
        </button>

        {current.productId ? (
          <button
            type="button"
            onClick={openProduct}
            aria-label={`${current.title} — view product and order`}
            className="block w-full cursor-pointer"
          >
            <img
              src={current.src}
              alt={current.title}
              className="max-h-[75vh] w-full object-contain"
              draggable={false}
            />
          </button>
        ) : (
          <img
            src={current.src}
            alt={current.title}
            className="max-h-[75vh] w-full object-contain"
            draggable={false}
          />
        )}

        {current.productId && (
          <div className="p-3">
            <button
              type="button"
              onClick={openProduct}
              className="h-11 w-full rounded-lg bg-mainGreen text-sm font-semibold text-white hover:opacity-90"
            >
              Order now
            </button>
          </div>
        )}

        {many && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous advert"
              className="absolute left-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white hover:bg-black/60"
            >
              <MdChevronLeft size={24} />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next advert"
              className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white hover:bg-black/60"
            >
              <MdChevronRight size={24} />
            </button>
            <div className="flex justify-center gap-1.5 pb-3">
              {ads.map((ad, i) => (
                <button
                  key={ad.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Show advert ${i + 1} of ${ads.length}`}
                  className={`h-2 w-2 rounded-full ${
                    i === index ? "bg-mainGreen" : "bg-gray-300"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PromoPopup;
