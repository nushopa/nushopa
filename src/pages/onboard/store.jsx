import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import axiosClient from "../../lib/axiosClient";
import { useSelector, useDispatch } from "react-redux";
import Breadcrumb from "../../components/molecule/breadcrumbs/breadcrumbs";
import ProductItem from "../../components/products/productItem";
import { setCarte } from "../../redux/cart";
import { MdOutlineCategory } from "react-icons/md";
import { FiChevronUp } from "react-icons/fi";
import { useLocation, useNavigate } from "react-router-dom";
import ProductItemStore from "../../components/products/productItemStore";
import { Helmet } from "react-helmet-async";
import { CircularPagination } from "../../components/pagination/pagination";
import CategoryDrawer from "../../components/drawer/categoryDrawer";
import { scrollToTop } from "../../lib/util/scrollUp";
import DashboardLayout from "../../layouts/DashboardLayout";
import LandingAds from "../../components/ads/LandingAds";
import CategoryMenu from "../../components/drawer/categoryMenu";
import DepartmentBar from "../../components/departments/DepartmentBar";
import { useDepartments } from "../../lib/hooks/useDepartments";
import { useProductSearch } from "../../lib/hooks/useProductSearch";

const PAGE_SIZE = 20;

const buildProductUrl = (selectedCategories, page, department) => {
  const departmentParam = department
    ? `&department=${encodeURIComponent(department)}`
    : "";
  if (selectedCategories.includes("All")) {
    return `product?page=${page}&limit=20${departmentParam}`;
  }
  const categoryQueryParam = selectedCategories
    .map((category) => `q=${category.replace(/\s/g, "%20")}`)
    .join("&");
  return `product?${categoryQueryParam}&page=${page}&limit=20${departmentParam}`;
};

const Loader = () => {
  return <span className="loader"></span>;
};

const Store = () => {
  const { departments, loading: departmentsLoading } = useDepartments();
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedCategories, setSelectedCategories] = useState(["All"]);
  const [categories, setCategories] = useState(["All"]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [generalProduct, setGeneralProduct] = useState([]);
  const [carter, setCarter] = useState([]);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const openDrawer = () => setOpen(!open);
  const closeDrawer = () => setOpen(false);
  const location = useLocation();
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const user = useSelector((state) => state.user.user);
  // Only the most recent page request may update the screen.
  const latestRequest = useRef(0);

  // The URL is the single source of truth for the search term.
  const searchQuery = useMemo(
    () => (new URLSearchParams(location.search).get("q") ?? "").trim(),
    [location.search],
  );

  // Pick the default department (Groceries, else the first live one) once the
  // list arrives. With no departments (pre-migration) we fall back to the
  // backend default by sending no department param.
  const noDepartments = !departmentsLoading && departments.length === 0;
  const deptReady = noDepartments || Boolean(selectedDepartment);

  useEffect(() => {
    if (departmentsLoading || departments.length === 0 || selectedDepartment)
      return;
    const first =
      departments.find((department) => department.slug === "groceries") ??
      departments[0];
    setSelectedDepartment(first.slug);
  }, [departments, departmentsLoading, selectedDepartment]);

  const handleDepartmentSelect = (slug) => {
    if (slug === selectedDepartment) return;
    setSelectedDepartment(slug);
    setSelectedCategories(["All"]);
    setCategories(["All"]);
    setCurrentPage(1);
    closeDrawer();
    scrollToTop();
  };

  // Searches the WHOLE catalogue of the selected department, not just the 20
  // products on this page.
  const {
    results: searchResults,
    loading: searchLoading,
    error: searchError,
    fuzzy: searchFuzzy,
    isSearching,
    retry: retrySearch,
  } = useProductSearch(searchQuery, {
    debounceMs: 0,
    department: selectedDepartment,
    enabled: deptReady,
  });

  const fetchDataAndSetState = useCallback(
    async (page = currentPage) => {
      if (!deptReady) return;
      const requestId = ++latestRequest.current;
      setLoading(true);
      setError(false);
      const apiUrl = buildProductUrl(
        selectedCategories,
        page,
        selectedDepartment,
      );
      try {
        const response = await axiosClient.get(apiUrl, { timeout: 8000 });
        if (requestId !== latestRequest.current) return;
        const data = Array.isArray(response.data?.products)
          ? response.data.products.filter(Boolean)
          : [];

        setGeneralProduct(data);
        setTotalPages(Math.max(1, Number(response.data?.totalPages) || 1));
      } catch (error) {
        if (requestId !== latestRequest.current) return;
        setError(true);
      } finally {
        setTimeout(() => {
          if (requestId === latestRequest.current) setLoading(false);
        }, 400);
      }
    },
    [
      currentPage,
      selectedCategories,
      selectedDepartment,
      deptReady,
    ],
  );

  useEffect(() => {
    if (!deptReady) return undefined;
    let cancelled = false;
    const fetchCategories = async () => {
      try {
        const response = await axiosClient.get("category/get", {
          params: selectedDepartment
            ? { department: selectedDepartment }
            : {},
        });
        if (cancelled) return;
        const fetchedCategories = (response.data?.agriculturalCategories ?? [])
          .map((category) => category?.category)
          .filter(Boolean);
        setCategories(["All", ...fetchedCategories]);
      } catch (error) {
        if (!cancelled) {
          console.error("Error fetching categories:", error);
          setCategories(["All"]);
        }
      }
    };

    fetchCategories();
    return () => {
      cancelled = true;
    };
  }, [selectedDepartment, deptReady]);

  // Runs on mount and whenever the page, category or department changes
  // (fetchDataAndSetState depends on all of them).
  // While a search is active the results come from the full catalogue, so the
  // per-page fetch is skipped (and runs again as soon as the search clears).
  useEffect(() => {
    if (searchQuery || !deptReady) return;
    fetchDataAndSetState();
  }, [fetchDataAndSetState, searchQuery, deptReady]);

  // A new search always starts on page 1 and searches every category.
  useEffect(() => {
    setCurrentPage(1);
    if (searchQuery) {
      setSelectedCategories(["All"]);
    }
  }, [searchQuery]);

  const handleCategoryToggle = (category) => {
    setSelectedCategories(() => {
      if (category === "All") {
        setCurrentPage(1);
        closeDrawer();
        scrollToTop();
        return ["All"];
      } else {
        setCurrentPage(1);
        navigate("/");
        closeDrawer();
        scrollToTop();
        return [category];
      }
    });
  };

  // Cart fetch keyed off Redux user, not localStorage.
  useEffect(() => {
    if (!user?._id) return;
    axiosClient.get(`cart/get/${user._id}`).then((response) => {
      if (response.data) {
        const cart = Array.isArray(response.data.cart) ? response.data.cart : [];
        setCarter(cart);
        dispatch(setCarte(cart));
      }
    });
  }, [user?._id, dispatch]);

  const searchTotalPages = Math.max(
    1,
    Math.ceil(searchResults.length / PAGE_SIZE),
  );

  // What is shown: a slice of the search results, or the server's current page.
  const visibleProducts = searchQuery
    ? searchResults.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
    : generalProduct;
  const visibleTotalPages = searchQuery ? searchTotalPages : totalPages;
  const isLoading = searchQuery ? searchLoading : loading;
  const hasError = searchQuery ? searchError : error;

  const handlePageChange = (newPage) => {
    if (newPage !== currentPage) {
      // Changing currentPage re-runs the fetch effect above.
      setCurrentPage(newPage);
      scrollToTop();
    }
  };

  return (
    <DashboardLayout searchDepartment={selectedDepartment}>
      <Helmet>
        <title>Nushopa | Our Store</title>
        <meta
          name="description"
          content="Welcome to Nushopa's store - your ultimate hub for farm-fresh, locally-sourced produce brought straight to you."
        />
      </Helmet>

      <DepartmentBar
        departments={departments}
        selectedSlug={selectedDepartment}
        onSelect={handleDepartmentSelect}
        className="mb-3"
      />

      <LandingAds className="h-full w-full" />

      <Breadcrumb categories={selectedCategories} />

      <div className="relative flex md:flex-row flex-col w-full gap-3 mt-7 font-workSans">
        <div className="fixed bottom-4 left-4 z-[45] md:hidden">
          <button
            type="button"
            onClick={openDrawer}
            aria-label="Browse product categories"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls="mobile-category-drawer"
            className="flex min-h-12 items-center gap-2.5 rounded-full border border-emerald-700/10 bg-white px-4 text-sm font-semibold text-mainGreen shadow-lg shadow-gray-900/15 transition hover:bg-emerald-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-mainGreen focus-visible:ring-offset-2 active:scale-[0.98]"
          >
            <MdOutlineCategory className="h-5 w-5" aria-hidden="true" />
            <span>Categories</span>
            <FiChevronUp className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
          </button>
        </div>

        <CategoryDrawer
          open={open}
          closeDrawer={closeDrawer}
          categories={categories}
          selectedCategories={selectedCategories}
          handleCategoryToggle={handleCategoryToggle}
        />

        <CategoryMenu
          categories={categories}
          selectedCategories={selectedCategories}
          handleCategoryToggle={handleCategoryToggle}
        />

        {isLoading && <Loader />}

        {!isLoading && !hasError && isSearching && searchFuzzy && (
          <div className="w-full text-sm text-gray-600 md:col-span-full">
            No exact match for &ldquo;{searchQuery}&rdquo;. Showing the closest
            products instead.
          </div>
        )}

        {!isLoading && !hasError && visibleProducts.length === 0 && (
          <div>
            {searchQuery
              ? `No products found for \u201C${searchQuery}\u201D.`
              : "No matching products found."}
          </div>
        )}

        {!isLoading && hasError && (
          <div>
            Could not load products. Please try again.
            {searchQuery && (
              <button
                type="button"
                onClick={retrySearch}
                className="ml-2 font-semibold text-mainGreen underline"
              >
                Retry
              </button>
            )}
          </div>
        )}

        {!isLoading && !hasError && (
          <div className="grid w-full grid-cols-1 gap-4 pb-24 md:grid-cols-2 md:pb-0 lg:grid-cols-3">
            {visibleProducts.map((data, index) => (
              <div key={data._id ?? index}>
                <div className="mb-6 z-[0] block w-full md:hidden">
                  <ProductItemStore
                    {...data}
                    productNameMaxLength={19}
                    carter={carter}
                  />
                </div>
                <div className="mb-2 hidden w-full md:block">
                  <ProductItem
                    {...data}
                    productNameMaxLength={19}
                    carter={carter}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {!isLoading && visibleTotalPages > 1 && (
        <div className="flex w-full justify-center items-center mx-auto my-10">
          <CircularPagination
            currentPage={currentPage}
            totalPages={visibleTotalPages}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </DashboardLayout>
  );
};

export default Store;