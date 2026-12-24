// Horizontal, scrollable department picker shown above the banner.
export default function DepartmentBar({
  departments = [],
  selectedSlug = "",
  onSelect,
  className = "",
}) {
  if (!departments.length) return null;

  return (
    <nav aria-label="Shop by department" className={`w-full ${className}`}>
      <div className="flex gap-2 overflow-x-auto overscroll-x-contain pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {departments.map((department) => {
          const active = department.slug === selectedSlug;
          return (
            <button
              key={department._id ?? department.slug}
              type="button"
              onClick={() => onSelect?.(department.slug)}
              aria-pressed={active}
              className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-mainGreen focus-visible:ring-offset-2 ${
                active
                  ? "border-mainGreen bg-mainGreen text-white"
                  : "border-gray-200 bg-white text-gray-700 hover:border-mainGreen hover:text-mainGreen"
              }`}
            >
              {department.imageUrl && (
                <img
                  src={department.imageUrl}
                  alt=""
                  className="h-5 w-5 rounded-full object-cover"
                />
              )}
              {department.name}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
