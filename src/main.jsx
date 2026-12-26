import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import store, { persistor } from "./redux/store";
import { GoogleOAuthProvider } from "@react-oauth/google";
import CookieBanner from "./components/cookieBanner/CookieBanner.jsx";
import AnalyticsConsent from "./components/analytics/AnalyticsConsent.jsx";
import AppBootLoader from "./components/common/AppBootLoader.jsx";
import ErrorBoundary from "./components/common/ErrorBoundary.jsx";
import { installErrorReporter } from "./lib/errorReporter.js";

installErrorReporter();

window.__nushopaBooted = true;

window.addEventListener("vite:preloadError", (event) => {
  event.preventDefault();
  window.__nushopaReloadOnce?.("preload");
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary>
      <GoogleOAuthProvider clientId="664962540991-7b5gmbe2035ngf9kcl6leuunrp17jgvv.apps.googleusercontent.com">
        <Provider store={store}>
          <PersistGate loading={<AppBootLoader />} persistor={persistor}>
            <AnalyticsConsent />
            <App />
            <CookieBanner />
          </PersistGate>
        </Provider>
      </GoogleOAuthProvider>
    </ErrorBoundary>
  </React.StrictMode>,
);
