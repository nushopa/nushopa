import axios from "axios";

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL,
  // Send the httpOnly access-token cookie on cross-origin requests.
  withCredentials: true,
});

// Registered once by <SessionBootstrap/> (it has the store). A hook instead of
// importing the store here, to avoid an import cycle.
let onUnauthorized = null;
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401 && onUnauthorized) onUnauthorized();
    return Promise.reject(error);
  },
);

export default axiosClient;