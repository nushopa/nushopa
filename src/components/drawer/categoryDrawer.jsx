import { Drawer } from "@material-tailwind/react";
import { FiCheck, FiX } from "react-icons/fi";

export default function CategoryDrawer({
  open,
  closeDrawer,
  categories,
  selectedCategories,
  handleCategoryToggle,
}) {
  return (
    <Drawer
      id="mobile-category-drawer"
      open={open}
      onClose={closeDrawer}
      placement="bottom"
      size={480}
      className="!left-0 !right-0 !top-auto !bottom-0 !h-[min(78dvh,36rem)] !w-full !max-w-none overflow-hidden rounded-t-3xl bg-white shadow-2xl md:hidden"
    >
      <div className="flex h-full max-h-[78dvh] flex-col overflow-hidden rounded-t-3xl bg-white pb-[env(safe-area-inset-bottom)]">
        <div className="flex items-start justify-between border-b border-gray-100 px-5 pb-4 pt-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">Shop by</p>
            <h3 className="mt-1 text-xl font-bold text-gray-900">Category</h3>
            <p className="mt-1 text-sm text-gray-500">Choose a category to filter products.</p>
          </div>
          <button
            onClick={closeDrawer}
            className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-mainGreen"
            aria-label="Close categories"
          >
            <FiX size={20} />
          </button>
        </div>

        <ul className="flex-1 space-y-2 overflow-y-auto overscroll-contain px-4 py-4">
          {categories.map((category, index) => {
            const isActive = selectedCategories.includes(category);
            return (
              <li key={index}>
                <button
                  onClick={() => handleCategoryToggle(category)}
                  className={`flex min-h-12 w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition-colors duration-150 ${
                    isActive
                      ? "border-emerald-700 bg-emerald-50 font-semibold text-mainGreen"
                      : "border-gray-200 bg-white text-gray-700 hover:border-emerald-300 hover:bg-emerald-50/60"
                  }`}
                >
                  <span>{category}</span>
                  {isActive && (
                    <FiCheck
                      size={16}
                      className="text-mainGreen"
                      strokeWidth={2.5}
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </Drawer>
  );
}
