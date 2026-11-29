import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";

/**
 * Takes the customer back to the page they came from. When the page was
 * opened directly (a shared link, a refresh) there is nothing to go back to,
 * so it goes to `fallback` instead of leaving the app.
 */
export default function BackButton({ fallback = "/", label = "Back", className = "" }) {
  const navigate = useNavigate();
  const location = useLocation();

  const goBack = () => {
    // "default" means this is the first entry in the app's history.
    if (location.key !== "default") navigate(-1);
    else navigate(fallback);
  };

  return (
    <button
      type="button"
      onClick={goBack}
      aria-label={label}
      className={`inline-flex items-center gap-2 rounded-full py-1.5 pl-2 pr-4 text-sm font-medium text-[#1F3A26] transition hover:bg-[#E6EDE3] focus:outline-none focus-visible:ring-2 focus-visible:ring-mainGreen ${className}`}
    >
      <ArrowLeftIcon className="h-5 w-5" />
      {label}
    </button>
  );
}
