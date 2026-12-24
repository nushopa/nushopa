import { API_BASE_URL } from "../lib/apiBase.js";
import { useDispatch, useSelector } from "react-redux";
import { useState, useEffect, Suspense } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  Avatar,
  Card,
  List,
  ListItem,
  ListItemPrefix,
  Typography,
} from "@material-tailwind/react";
import { truncateString } from "../lib/util/truncateString";
import { setCarte } from "../redux/cart";
import { TabsWithIcon } from "../components/molecule/tabs/tab";
import TabItem from "../components/landingSection/tabItem";
import { Helmet } from "react-helmet-async";
import { Loader } from "../components/molecule/loader/tabLoader";
import { FooterWithSitemap } from "../components/common/footer/footer.jsx";
import LandingAds from "../components/ads/LandingAds.jsx";
import SearchBar from "../components/common/search/SearchBar.jsx";
import DepartmentBar from "../components/departments/DepartmentBar.jsx";
import { useDepartments } from "../lib/hooks/useDepartments";

const Landing = () => {
  const { user } = useSelector((state) => state.user);
  const { departments, loading: departmentsLoading } = useDepartments();
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [categories, setCategories] = useState(["Most-Recent"]);
  const [activeTab, setActiveTab] = useState("Most-Recent");
  const [activeTabValue, setActiveTabValue] = useState("Most-Recent");
  const [carter, setCarter] = useState([]);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchField, setSearchField] = useState("");
  const [details, setDetails] = useState([]);
  const [filteredDetails, setFilteredDetails] = useState([]);
  const [loading, setLoading] = useState(true);

  let baseUrl = API_BASE_URL;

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
    setCategories(["Most-Recent"]);
    setActiveTab("Most-Recent");
    setActiveTabValue("Most-Recent");
  };

  useEffect(() => {
    if (!deptReady) return undefined;
    let cancelled = false;
    const fetchData = async () => {
      try {
        const response = await axios.get(`${baseUrl}category/get`, {
          params: selectedDepartment ? { department: selectedDepartment } : {},
          timeout: 15000,
        });
        if (cancelled) return;
        const fetchedCategories = (response.data?.agriculturalCategories ?? [])
          .map((category) => category?.category)
          .filter(Boolean);
        const newCategories = ["Most-Recent", ...fetchedCategories];
        setCategories(newCategories);
        setActiveTab(newCategories[0].replace(/\s/g, "%20"));
      } catch (error) {
        if (!cancelled) {
          setCategories(["Most-Recent"]);
          setActiveTab("Most-Recent");
        }
      }
    };

    fetchData();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseUrl, selectedDepartment, deptReady]);

  const categoryQueryParam = categories.map((category) =>
    category.replace(/\s/g, "%20"),
  );

  const handleTabClick = (value) => {
    setActiveTab(value);
    setActiveTabValue(value);
  };

  useEffect(() => {
    let userId = localStorage.getItem("userId");
    if (userId !== null) {
      axios
        .get(`${baseUrl}cart/get/${userId}`, { timeout: 15000 })
        .then((response) => {
          if (response.data) {
            const cart = Array.isArray(response.data.cart)
              ? response.data.cart
              : [];
            setCarter(cart);
            dispatch(setCarte(cart));
          }
        })
        .catch(() => {});
    }
  }, [dispatch, baseUrl]);

  // Products for the search suggestions, scoped to the selected department.
  useEffect(() => {
    if (!deptReady) return undefined;
    let cancelled = false;
    setLoading(true);
    axios
      .get(`${baseUrl}product`, {
        params: selectedDepartment ? { department: selectedDepartment } : {},
        timeout: 15000,
      })
      .then((response) => {
        if (cancelled) return;
        if (response.data) {
          const products = Array.isArray(response.data.products)
            ? response.data.products.filter(Boolean)
            : [];
          setDetails(products);
          setFilteredDetails(products);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setDetails([]);
          setFilteredDetails([]);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseUrl, selectedDepartment, deptReady]);

  // Update filteredDetails whenever searchField changes
  useEffect(() => {
    const query = searchField.toLowerCase();
    const filteredProducts = details.filter((product) =>
      [
        product?.product_name,
        product?.product_cat,
        product?.product_brand_name,
        product?.product_sub_cat,
      ].some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(query),
      ),
    );
    setFilteredDetails(filteredProducts);
  }, [searchField, details]);

  const handleSearch = () => {
    if (searchField.trim() !== "") {
      const query = encodeURIComponent(searchField.trim());
      navigate(`/our-store?q=${query}`);
    }
  };

  const data = categories.map((category) => ({
    label: category,
    value: categoryQueryParam[categories.indexOf(category)],
    desc: (
      <TabItem
        category={activeTab}
        carter={carter}
        department={selectedDepartment}
      />
    ),
  }));

  return (
    <>
      <Suspense fallback={<Loader />}>
        <Helmet>
          <title>Nushopa</title>
          <meta
            name="description"
            content="Nushopa - Your one-stop destination for fresh, locally-sourced farm produce delivered straight to your doorstep. Explore a variety of organic fruits, vegetables, and more!"
          />
        </Helmet>

        <div className="site-container">
          <DepartmentBar
            departments={departments}
            selectedSlug={selectedDepartment}
            onSelect={handleDepartmentSelect}
            className="mb-3"
          />

          <LandingAds className="h-full w-full" />
          <div className="hidden flex my-3">
            <SearchBar
              placeholder="What would you like to order today?"
              value={searchField}
              onChange={setSearchField}
              onSearch={handleSearch}
              className="w-full [&_input]:text-black [&_input]:bg-white [&_input]:border-green-900 [&_input]:border [&_input]:rounded-none [&_input]:rounded-l-lg [&_button]:bg-mainGreen [&_button]:hover:bg-green-700 [&_button]:rounded-none [&_button]:rounded-r-lg [&_button]:border-0"
            />
          </div>

          {/* Loader while departments/products are loading */}
          {loading || !deptReady ? (
            <Loader />
          ) : (
            <>
              {searchField && filteredDetails.length > 0 && (
                <Card className="mt-2 h-[20rem] w-full overflow-y-auto absolute z-[700] top-38">
                  {filteredDetails?.map((item, index) => (
                    <List key={index}>
                      <ListItem
                        onClick={() => navigate(`/product/${item._id}`)}
                      >
                        <ListItemPrefix>
                          <Avatar
                            variant="circular"
                            alt="candice"
                            src={item?.product_image}
                          />
                        </ListItemPrefix>

                        <div>
                          <Typography variant="h6" color="blue-gray">
                            {truncateString(item?.product_name, 18)}
                          </Typography>
                          <Typography
                            variant="small"
                            color="gray"
                            className="font-normal"
                          >
                            {item?.product_cat}
                          </Typography>
                        </div>
                      </ListItem>
                    </List>
                  ))}
                </Card>
              )}

              <main>
                <TabsWithIcon
                  data={data}
                  activeTabValue={activeTabValue}
                  handleTabClick={handleTabClick}
                />
              </main>
            </>
          )}
        </div>
        {/* <DialogDefault open={openDialog} handler={handleDialogClose}/> */}
      </Suspense>

      {!user?._id ? <FooterWithSitemap /> : null}
    </>
  );
};
export default Landing;
