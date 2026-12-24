import { useState, useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FaShoppingCart,
  FaSignInAlt,
  FaBars,
  FaTimes,
  FaSignOutAlt,
  FaLongArrowAltRight,
  FaGift,
} from "react-icons/fa";
import { BiSupport } from "react-icons/bi";
import { TbShoppingBagCheck } from "react-icons/tb";
import UserDropdown from "./UserDropdown";
import SearchBar from "../search/SearchBar";
import { useLogoutUserMutation } from "../../../services/api";
import { clearUser } from "../../../redux/user";
import NotificationBell from "../../notification/NotificationBell";
import LocationPicker from "../../location/LocationPicker";
import AnnaLogo from "../../../assets/anna-logo.png";
import Logo from "../../../assets/christmas_logo 2.png";

const IngredientsLink = ({ align = "center", className = "" }) => (
  <Link
    to="/ingredients"
    aria-label="Ask Anna, your AI cooking assistant"
    className={`group relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-white p-1 transition-colors hover:bg-green-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFEA00] ${className}`}
  >
    <img src={AnnaLogo} alt="" className="h-full w-full object-contain" />
    <span
      role="tooltip"
      className={`pointer-events-none absolute top-full z-50 mt-2 hidden whitespace-nowrap rounded-md bg-gray-900 px-2.5 py-1.5 text-xs font-medium text-white shadow-lg group-hover:block group-focus-visible:block ${
        align === "right" ? "right-0" : "left-1/2 -translate-x-1/2"
      }`}
    >
      Ask Anna
    </span>
  </Link>
);

const HeaderInfo = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const { user } = useSelector((state) => state.user);
  // CHANGED: was `const isLoggedIn = !!user;` — must match ProtectedRoute's rule
  const isLoggedIn = !!user && Number(user.role) === 2001;

  const profileImg = user?.profile_picture;

  const [logoutApi, { isLoading: isLoggingOut }] = useLogoutUserMutation();

  const userInitials = user
    ? `${user.first_name?.[0] || ""}${user.last_name?.[0] || ""}`.toUpperCase()
    : "?";

  // The search term lives in the URL. Keep the box in step with it so it
  // empties when the search is cleared elsewhere (category click, logo link...).
  // Compared trimmed, so a trailing space the user just typed is not removed.
  const urlQuery =
    location.pathname === "/"
      ? (new URLSearchParams(location.search).get("q") || "").trim()
      : "";

  useEffect(() => {
    setSearchQuery((current) =>
      current.trim() === urlQuery ? current : urlQuery,
    );
  }, [urlQuery]);

  // Live search as the user types, debounced so we do not navigate (and
  // re-render the whole store) on every single keystroke.
  const previousQuery = useRef(searchQuery);
  useEffect(() => {
    const previous = previousQuery.current;
    previousQuery.current = searchQuery;
    const trimmed = searchQuery.trim();

    if (!trimmed) {
      // The user emptied the box: clear the search so every product shows again.
      // (Not on first render, where an empty box just means "no ?q= yet".)
      if (previous.trim() && urlQuery) navigate("/", { replace: true });
      return undefined;
    }
    if (trimmed === urlQuery) return undefined;
    const id = setTimeout(() => {
      navigate(`/?q=${encodeURIComponent(trimmed)}`, { replace: true });
    }, 250);
    return () => clearTimeout(id);
    // urlQuery is deliberately not a dependency: only typing should navigate.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, navigate]);

  const handleSearch = (query) => {
    if (query?.trim()) {
      navigate(`/?q=${encodeURIComponent(query.trim())}`, { replace: true });
    }
  };

  const handleLogout = async () => {
    try {
      await logoutApi().unwrap();
    } catch (_backendError) {
      console.warn("Backend logout failed, clearing client state anyway.");
    } finally {
      dispatch(clearUser());
      setIsMenuOpen(false);
      navigate("/sign-in", { replace: true });
    }
  };

  return (
    <>
      <div className="sticky top-10 left-0 right-0 z-50 w-full py-4 bg-transparent">
        <div className="site-container">
          <header className="w-full h-[4rem] bg-mainGreen text-white shadow-2xl rounded-full">
            <nav className="w-full px-5 lg:px-6">
              <div className="flex items-center justify-between h-16">
                <div className="flex-1 flex items-center justify-start gap-2 sm:gap-3 min-w-0">
                  <Link to="/" className="flex-shrink-0">
                    <img
                      src={Logo}
                      alt="Nushopa Logo"
                      className="h-9 w-auto"
                      loading="lazy"
                    />
                  </Link>
                  <LocationPicker />
                </div>

                <div className="hidden md:flex items-center justify-center">
                  {isLoggedIn && (
                    <SearchBar
                      value={searchQuery}
                      onChange={setSearchQuery}
                      onSearch={handleSearch}
                      placeholder="Search products..."
                      showSuggestions={false}
                    />
                  )}

                  {!isLoggedIn && (
                    <div className="flex items-center gap-10 font-medium">
                      <Link
                        to="/about-us"
                        className="hover:text-green-200 transition-colors"
                      >
                        Company
                      </Link>
                      <Link
                        to="/merchant"
                        className="hover:text-green-200 transition-colors"
                      >
                        Merchant
                      </Link>
                      <Link
                        to="/stories"
                        className="hover:text-green-200 transition-colors"
                      >
                        Stories
                      </Link>
                      <Link
                        to="/contact"
                        className="hover:text-green-200 transition-colors"
                      >
                        Contact
                      </Link>
                    </div>
                  )}
                </div>

                <div className="hidden md:flex flex-1 items-center justify-end gap-8">
                  <div className="flex items-center gap-5">
                    {!isLoggedIn && (
                      <>
                        <Link
                          to="/sign-in"
                          className="flex items-center gap-2 px-6 py-2.5 bg-[#FFEA00] text-mainGreen hover:bg-gray-100 font-medium rounded-lg transition-all shadow-sm text-sm"
                        >
                          <FaSignInAlt className="text-base" />
                          Login
                        </Link>
                        <div className="h-6 w-px bg-green-400/50" />
                      </>
                    )}

                    {isLoggedIn && <IngredientsLink />}

                    <Link
                      to="/"
                      className="relative group p-2 bg-white rounded-full hover:bg-green-700/30 transition-colors"
                    >
                      <FaShoppingCart className="text-xl text-mainGreen" />
                    </Link>

                    {isLoggedIn && <div className="h-6 w-px bg-green-400/50" />}

                    {isLoggedIn && (
                      <UserDropdown user={user} profileImg={profileImg} />
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 md:hidden">
                  {isLoggedIn && <IngredientsLink align="right" />}
                  <button
                    className="p-2 rounded-md bg-green-700 hover:bg-green-600 transition-colors"
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    aria-label="Toggle menu"
                  >
                    {isMenuOpen ? (
                      <FaTimes className="h-5 w-5" />
                    ) : (
                      <FaBars className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              {isMenuOpen && (
                <div className="md:hidden py-4 border-t border-green-600/30 bg-mainGreen rounded-b-3xl">
                  <div className="flex flex-col gap-1">
                    {isLoggedIn ? (
                      <>
                        <div className="flex items-center gap-3 px-5 py-3 border-b border-green-600/30 mb-1">
                          {profileImg ? (
                            <img
                              src={profileImg}
                              alt="Profile"
                              className="w-9 h-9 rounded-full object-cover border-2 border-white/40"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-[#FFEA00] text-mainGreen font-bold flex items-center justify-center text-sm uppercase flex-shrink-0">
                              {userInitials}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-semibold text-white truncate">
                              {user?.first_name} {user?.last_name}
                            </p>
                            <p className="text-xs text-green-200 truncate">
                              {user?.email}
                            </p>
                          </div>
                        </div>

                        <Link
                          to="/refer"
                          onClick={() => setIsMenuOpen(false)}
                          className="mx-3 my-2 flex items-center justify-between rounded-xl border border-white/20 bg-white px-4 py-3 text-mainGreen shadow-sm transition-colors hover:bg-emerald-50"
                        >
                          <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-mainGreen">
                              <FaGift className="text-lg" />
                            </span>
                            <span>
                              <span className="block font-semibold text-mainGreen">
                                Refer &amp; Earn
                              </span>
                              <span className="block text-xs text-gray-600">
                                Share your link · earn data
                              </span>
                            </span>
                          </div>
                          <FaLongArrowAltRight className="text-mainGreen" />
                        </Link>

                        <Link
                          to="/my-order"
                          onClick={() => setIsMenuOpen(false)}
                          className="flex items-center justify-between px-5 py-3 text-white hover:bg-green-700/40 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <TbShoppingBagCheck className="text-xl" />
                            <span className="font-medium">My Order</span>
                          </div>
                          <FaLongArrowAltRight className="text-green-300" />
                        </Link>

                        <Link
                          to="/"
                          onClick={() => setIsMenuOpen(false)}
                          className="flex items-center justify-between px-5 py-3 text-white hover:bg-green-700/40 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <FaShoppingCart className="text-xl" />
                            <span className="font-medium">Cart</span>
                          </div>
                          <FaLongArrowAltRight className="text-green-300" />
                        </Link>

                        <NotificationBell
                          variant="menu-item"
                          onNavigate={() => setIsMenuOpen(false)}
                        />

                        <Link
                          to="/contact"
                          onClick={() => setIsMenuOpen(false)}
                          className="flex items-center justify-between px-5 py-3 text-white hover:bg-green-700/40 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <BiSupport className="text-xl" />
                            <span className="font-medium">Support</span>
                          </div>
                          <FaLongArrowAltRight className="text-green-300" />
                        </Link>

                        <div className="border-t border-green-600/30 mt-1 pt-1">
                          <button
                            onClick={handleLogout}
                            disabled={isLoggingOut}
                            className="flex items-center gap-3 px-5 py-3 text-red-300 hover:bg-green-700/40 w-full text-left transition-colors disabled:opacity-50"
                          >
                            <FaSignOutAlt className="text-xl" />
                            <span className="font-medium">
                              {isLoggingOut ? "Logging out..." : "Logout"}
                            </span>
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <Link
                          to="/about-us"
                          onClick={() => setIsMenuOpen(false)}
                          className="px-5 py-3 text-white font-medium hover:bg-green-700/40 transition-colors"
                        >
                          Company
                        </Link>
                        <Link
                          to="/logistics"
                          onClick={() => setIsMenuOpen(false)}
                          className="px-5 py-3 text-white font-medium hover:bg-green-700/40 transition-colors"
                        >
                          Logistics
                        </Link>
                        <Link
                          to="/contact"
                          onClick={() => setIsMenuOpen(false)}
                          className="px-5 py-3 text-white font-medium hover:bg-green-700/40 transition-colors"
                        >
                          Contact
                        </Link>
                        <Link
                          to="/"
                          onClick={() => setIsMenuOpen(false)}
                          className="px-5 py-3 text-white font-medium hover:bg-green-700/40 transition-colors flex items-center gap-3"
                        >
                          <FaShoppingCart className="text-xl" />
                          Cart
                        </Link>
                        <div className="px-5 pt-3 pb-2">
                          <Link
                            to="/sign-in"
                            onClick={() => setIsMenuOpen(false)}
                            className="flex items-center justify-center gap-2 w-full py-3 bg-[#FFEA00] text-mainGreen font-semibold rounded-xl transition-all"
                          >
                            <FaSignInAlt />
                            Login
                          </Link>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
            </nav>
          </header>
        </div>
      </div>
    </>
  );
};

export default HeaderInfo;
