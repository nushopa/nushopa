import AddCommasToNumber from "../../lib/util/addComma";

export default function PriceOptionSelect({ options, selectedId, onChange }) {
  if (!options?.length) return null;
  return (
    <select
      value={selectedId ?? ""}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Choose size / option"
      className="mb-2 w-full rounded-md border border-gray-300 bg-white p-1.5 text-sm text-gray-800"
    >
      {options.map((o) => (
        <option key={o._id} value={o._id}>
          {o.label} · ₦{AddCommasToNumber(o.price)}
        </option>
      ))}
    </select>
  );
}