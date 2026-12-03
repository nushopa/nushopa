import { useState, useEffect, useCallback } from "react";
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

const Loader = () => {
  return <span className="loader"></span>;
};

const Store = () => {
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
  const [searchField, setSearchField] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const user = useSelector((state) => state.user.user);

  const getApiUrl = (selectedCategories, page) => {
    if (selectedCategories.includes("All")) {
      return `product?page=${page}&limit=20`;
    } else {
      const categoryQueryParam = selectedCategories
        .map((category) => `q=${category.replace(/\s/g, "%20")}`)
        .join("&");
      return `product?${categoryQueryParam}&page=${page}&limit=20`;
    }
  };

  const fetchDataAndSetState = useCallback(
    async (page = currentPage) => {
      setLoading(true);
      setError(false);
      const apiUrl = getApiUrl(selectedCategories, page);
      try {
        const response = await axiosClient.get(apiUrl, { timeout: 8000 });
        const data = Array.isArray(response.data?.products)
          ? response.data.products.filter(Boolean)
          : [];

        setGeneralProduct(data);
        setTotalPages(Math.max(1, Number(response.data?.totalPages) || 1));
      } catch (error) {
        setError(true);
      } finally {
        setTimeout(() => setLoading(false), 400);
      }
    },
    [currentPage, selectedCategories],
  );

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axiosClient.get("category/get");
        const fetchedCategories = (response.data?.agriculturalCategories ?? [])
          .map((category) => category?.category)
          .filter(Boolean);
        setCategories(["All", ...fetchedCategories]);
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };

    fetchCategories();
  }, []);

  // Runs on mount and whenever the page or category changes
  // (fetchDataAndSetState depends on both).
  useEffect(() => {
    fetchDataAndSetState();
  }, [fetchDataAndSetState]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const query = params.get("q");
    setSearchField(query || "");

    if (query) {
      setSelectedCategories(["All"]);
    }
  }, [location.search]);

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

  const normalizedSearch = searchField.toLowerCase().trim();

  // Brand and sub-category are optional, so every field is null-safe.
  const has = (value) =>
    String(value ?? "")
      .toLowerCase()
      .includes(normalizedSearch);

  const filteredProducts = generalProduct.filter((product) => {
    if (!normalizedSearch) return true;

    return (
      has(product.product_name) ||
      has(product.product_cat) ||
      has(product.product_brand_name) ||
      has(product.product_sub_cat) ||
      String(product.product_price).includes(normalizedSearch)
    );
  });

  const handlePageChange = (newPage) => {
    if (newPage !== currentPage) {
      // Changing currentPage re-runs the fetch effect above.
      setCurrentPage(newPage);
      scrollToTop();
    }
  };

  return (
    <DashboardLayout>
      <Helmet>
        <title>Nushopa | Our Store</title>
        <meta
          name="description"
          content="Welcome to Nushopa's store - your ultimate hub for farm-fresh, locally-sourced produce brought straight to you."
        />
      </Helmet>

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
          selectedCategories={selectedCategories}
          handleCategoryToggle={handleCategoryToggle}
          onCategoriesLoaded={setCategories}
        />

        {loading && <Loader />}

        {!loading && !error && filteredProducts.length === 0 && (
          <div>No matching products found.</div>
        )}

        {!loading && error && (
          <div>Could not load products. Please try again.</div>
        )}

        {!loading && (
          <div className="grid w-full grid-cols-1 gap-4 pb-24 md:grid-cols-2 md:pb-0 lg:grid-cols-3">
            {filteredProducts.map((data, index) => (
              <div key={data._id ?? index}>
                <div className="mb-6 z-[0] block md:hidden w-full">
                  <ProductItemStore
                    {...data}
                    productNameMaxLength={19}
                    carter={carter}
                  />
                </div>
                <div className="mb-2 hidden md:block w-full">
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

      {!loading && totalPages > 1 && (
        <div className="flex w-full justify-center items-center mx-auto my-10">
          <CircularPagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </DashboardLayout>
  );
};

export default Store;
