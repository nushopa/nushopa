import { useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  Avatar,
  Card,
  List,
  ListItem,
  ListItemPrefix,
  Typography,
} from "@material-tailwind/react";
import { truncateString } from "../lib/util/truncateString";
import SearchBar from "../components/common/search/SearchBar";
import { useProductSearch } from "../lib/hooks/useProductSearch";

export default function DashboardLayout({ children, searchDepartment = "" }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchField, setSearchField] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // Suggestions come from the whole catalogue of the current department, not
  // just the first API page.
  const { results, loading, isSearching } = useProductSearch(searchField, {
    debounceMs: 250,
    department: searchDepartment,
  });
  const suggestions = results; // every match; the list scrolls
  const showDropdown =
    dropdownOpen && isSearching && !loading && suggestions.length > 0;

  const urlQuery = (new URLSearchParams(location.search).get("q") || "").trim();

  // Keep the box in step with the URL (e.g. after clicking a category clears it).
  // The comparison is on the TRIMMED text: otherwise typing "red " would be
  // reset to "red" and the space the user just typed would be swallowed.
  useEffect(() => {
    setSearchField((current) => (current.trim() === urlQuery ? current : urlQuery));
  }, [urlQuery]);

  // Typing updates the URL so the store page shows the matching products.
  useEffect(() => {
    const trimmed = searchField.trim();
    if (trimmed === urlQuery) return;
    if (trimmed) {
      navigate(`/?q=${encodeURIComponent(trimmed)}`, { replace: true });
    } else if (urlQuery) {
      navigate("/", { replace: true });
    }
    // Only react to what the user types, not to URL changes (handled above).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchField]);

  const handleChange = (value) => {
    setSearchField(value);
    setDropdownOpen(true);
  };

  const handleSearch = () => {
    if (searchField.trim()) {
      const query = encodeURIComponent(searchField.trim());
      setDropdownOpen(false);
      navigate(`/?q=${query}`);
    }
  };

  const handleProductClick = (productId) => {
    setDropdownOpen(false);
    setSearchField("");
    navigate(`/product/${productId}`);
  };

  return (
    <div>
      <div className="site-container flex md:hidden my-3 relative">
        <SearchBar
          placeholder="What would you like to order today?"
          value={searchField}
          onChange={handleChange}
          onSearch={handleSearch}
          className="w-full [&_input]:text-black [&_input]:bg-white [&_input]:border-green-900 [&_input]:border [&_input]:rounded-none [&_input]:rounded-l-lg [&_button]:bg-mainGreen [&_button]:hover:bg-green-700 [&_button]:rounded-none [&_button]:rounded-r-lg [&_button]:border-0"
        />

        {showDropdown && (
          <Card className="absolute top-full left-0 right-0 mt-1 max-h-[20rem] overflow-y-auto z-[700] shadow-lg">
            {suggestions.map((item, index) => (
              <List key={item._id ?? index}>
                <ListItem onClick={() => handleProductClick(item._id)}>
                  <ListItemPrefix>
                    <Avatar
                      variant="circular"
                      alt={item?.product_name}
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
      </div>

      <main className="site-container py-5 md:py-12">{children}</main>
    </div>
  );
}