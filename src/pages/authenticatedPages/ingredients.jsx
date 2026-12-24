import { Helmet } from "react-helmet-async";
import DashboardLayout from "../../layouts/DashboardLayout";
import BackButton from "../../components/atoms/BackButton";
import IngredientAssistant from "../../components/ingredients/IngredientAssistant";

export default function Ingredients() {
  return (
    <DashboardLayout>
      <Helmet>
        <title>Nushopa | Cooking assistant</title>
      </Helmet>

      <div className="mx-auto w-full max-w-3xl font-workSans">
        <BackButton fallback="/" className="-ml-2" />
        <h1 className="mt-2 text-2xl font-semibold text-gray-900">Cooking assistant</h1>
        <p className="mt-1 text-sm text-gray-600">
          Ask me what to cook, or anything about any department in our store. Press Continue on
          a suggested list to add everything to your cart.
        </p>

        <IngredientAssistant className="mt-5 h-[70vh] min-h-[420px]" />
      </div>
    </DashboardLayout>
  );
}
