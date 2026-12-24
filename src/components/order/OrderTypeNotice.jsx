import { orderTypeInfo } from "../../lib/util/orderClassification";

const TONES = {
  amber: "border-amber-300 bg-amber-50 text-amber-900",
  purple: "border-purple-300 bg-purple-50 text-purple-900",
  green: "border-green-200 bg-green-50 text-green-900",
};

const BADGES = {
  amber: "bg-amber-500 text-white",
  purple: "bg-purple-600 text-white",
  green: "bg-mainGreen text-white",
};

const accentFor = (orderType) =>
  orderType === "export" ? "purple" : orderType === "bulk" ? "amber" : "green";

export default function OrderTypeNotice({
  orderType = "local",
  isBulk = false,
  country,
  compact = false,
  className = "",
  actionLabel,
  onAction,
}) {
  const accent = accentFor(orderType);
  const info = orderTypeInfo(orderType, isBulk, country);

  return (
    <div
      role="status"
      className={`rounded-lg border px-3 py-3 text-sm ${TONES[accent]} ${className}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${BADGES[accent]}`}
        >
          {info.badge}
        </span>
        <span className="font-semibold">{info.title}</span>
        {orderType === "export" && country && (
          <span className="text-xs font-medium opacity-80">({country})</span>
        )}
      </div>
      {!compact && (
        <p className="mt-1 text-xs leading-relaxed opacity-90">
          {info.description}
        </p>
      )}
      {!compact && actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-2 inline-flex items-center rounded-md border border-current bg-white/70 px-2.5 py-1 text-xs font-semibold hover:bg-white"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
