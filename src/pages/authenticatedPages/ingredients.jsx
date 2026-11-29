import { useState } from "react";
import { Helmet } from "react-helmet-async";
import DashboardLayout from "../../layouts/DashboardLayout";
import BackButton from "../../components/atoms/BackButton";
import IngredientListCard from "../../components/ingredients/IngredientListCard";
import IngredientAssistant from "../../components/ingredients/IngredientAssistant";
import { useGetIngredientListsQuery } from "../../services/api";

const TABS = [
  ["lists", "Ready-made lists"],
  ["assistant", "Ask the assistant"],
];

/**
 * "Check your ingredients": every ready-made list in full, next to a cooking
 * assistant the customer can chat with. Both end in Continue -> cart.
 */
export default function Ingredients() {
  const { data, isLoading, isError, refetch } = useGetIngredientListsQuery();
  const [tab, setTab] = useState("lists"); // small screens show one panel at a time

  // Lists with nothing in them aren't worth showing.
  const lists = (data?.lists ?? []).filter((l) => l.items?.length > 0);

  return (
    <DashboardLayout>
      <Helmet>
        <title>Nushopa | Check your ingredients</title>
      </Helmet>

      <div className="mx-auto w-full max-w-6xl font-workSans">
        <BackButton fallback="/" className="-ml-2" />
        <h1 className="mt-2 text-2xl font-semibold text-gray-900">Check your ingredients</h1>
        <p className="mt-1 text-sm text-gray-600">
          Pick a ready-made list, or chat with the assistant to get ideas for what you want to
          cook. Press Continue to add everything to your cart.
        </p>

        {/* Small screens: switch between the two panels */}
        <div role="tablist" className="mt-5 flex rounded-full bg-[#E6EDE3] p-1 lg:hidden">
          {TABS.map(([key, label]) => (
            <button
              key={key}
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={`flex-1 rounded-full py-2 text-sm font-medium ${
                tab === key ? "bg-mainGreen text-white" : "text-[#1F3A26]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="mt-5 grid gap-6 lg:grid-cols-2 lg:items-start">
          <div className={tab === "lists" ? "block" : "hidden lg:block"}>
            <h2 className="mb-3 hidden text-lg font-semibold text-gray-900 lg:block">
              Ready-made lists
            </h2>
            {isLoading ? (
              <div className="space-y-3" aria-busy="true">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-24 animate-pulse rounded-xl bg-[#E6EDE3]" />
                ))}
              </div>
            ) : isError ? (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                Couldn&apos;t load the lists.{" "}
                <button onClick={refetch} className="font-semibold underline">
                  Try again
                </button>
              </div>
            ) : lists.length === 0 ? (
              <div className="rounded-xl border border-dashed border-gray-300 p-6 text-center text-sm text-gray-600">
                No ready-made lists yet. Ask the assistant for an idea instead.
              </div>
            ) : (
              <ul className="space-y-3">
                {lists.map((list) => (
                  <IngredientListCard key={list._id} list={list} />
                ))}
              </ul>
            )}
          </div>

          <div className={tab === "assistant" ? "block" : "hidden lg:block"}>
            <IngredientAssistant className="h-[70vh] min-h-[420px] lg:sticky lg:top-28 lg:h-[calc(100vh-11rem)]" />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
