import { useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import Store from "./onboard/store";
import Landing from "./landing";

const GuestLanding = () => {
  const { user } = useSelector((state) => state.user);
  const { search } = useLocation();
  const hasSearch = Boolean(new URLSearchParams(search).get("q")?.trim());

  if (user?._id || hasSearch) {
    return <Store />;
  }

  return <Landing />;
};

export default GuestLanding;
