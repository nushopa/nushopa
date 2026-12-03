import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ProtectedRoute from "./components/protectedRoute/index.jsx";
import NotFoundPage from "./pages/error/NotFoundPage.jsx";
import ErrorBoundary from "./components/common/ErrorBoundary.jsx";
import SessionBootstrap from "./components/auth/SessionBootstrap.jsx";

import MainLayout from "./layouts/MainLayout.jsx";
import Abouts from "./pages/onboard/Abouts.jsx";
import Helps from "./pages/onboard/Helps.jsx";
import Contact from "./pages/onboard/contact.jsx";
import Logistics from "./pages/onboard/logistics.jsx";
import GuestLanding from "./pages/GuestLanding.jsx";

import TermsAndConditions from "./pages/onboard/TermsAndConditions.jsx";
import PrivacyPolicy from "./pages/onboard/privacyPolicy.jsx";
import UserSignUp from "./pages/auth/userSignUp.jsx";
import UserSignIn from "./pages/auth/userSignIn.jsx";
import OTPVerification from "./pages/auth/otpVerification.jsx";
import ForgottenPassword from "./pages/auth/forgetPassword/forgottenPassword.jsx";
import OtpPassword from "./pages/auth/forgetPassword/otpPassword.jsx";
import ResetPassword from "./pages/auth/forgetPassword/resetPassword.jsx";
import Cart from "./components/cart/cart.jsx";
import Checkout from "./pages/authenticatedPages/checkout.jsx";
import MyOrder from "./pages/authenticatedPages/myOrder.jsx";
import OrderDetails from "./pages/authenticatedPages/orderDetails.jsx";
import ProductDescription from "./pages/authenticatedPages/productDescription.jsx";
import AuthCallback from "./pages/auth/AuthCallback.jsx";
import Ingredients from "./pages/authenticatedPages/ingredients.jsx";
import Refer from "./pages/authenticatedPages/refer.jsx";
import OrderStatus from "./pages/authenticatedPages/orderStatus";
import useAuth from "./lib/hooks/useAuth.js";
import { TawkProvider } from "./components/chat/ChatWidget.jsx";
import Stories from "./pages/stories/Stories.jsx";
import StoryDetail from "./pages/stories/StoryDetail.jsx";

function App() {
  const { user } = useAuth();
  return (
    <HelmetProvider>
      <TawkProvider user={user}>
        <SessionBootstrap />

        <Router>
          <ErrorBoundary>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="/" element={<GuestLanding />} />
              <Route path="/about-us" element={<Abouts />} />
              <Route path="/help" element={<Helps />} />
              <Route path="/merchant" element={<Logistics />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/stories" element={<Stories />} />
              <Route path="/stories/:slug" element={<StoryDetail />} />
              <Route path="/product/:id" element={<ProductDescription />} />
              <Route
                path="/terms-and-conditions"
                element={<TermsAndConditions />}
              />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />

              {/* Auth routes (Header hidden on these) */}
              <Route path="/sign-in" element={<UserSignIn />} />
              <Route path="/sign-up" element={<UserSignUp />} />
              <Route path="/verify-otp" element={<OTPVerification />} />
              <Route
                path="/forgotten-password"
                element={<ForgottenPassword />}
              />
              <Route path="/otp-password" element={<OtpPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/auth/callback" element={<AuthCallback />} />

              {/* Protected routes */}
              <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<GuestLanding />} />
                <Route path="/ingredients" element={<Ingredients />} />
                <Route path="/refer" element={<Refer />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/my-order" element={<MyOrder />} />
                <Route path="/order/:id" element={<OrderDetails />} />
                <Route
                  path="/order-status/:reference"
                  element={<OrderStatus />}
                />
              </Route>
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          </ErrorBoundary>
        </Router>

        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
      </TawkProvider>
    </HelmetProvider>
  );
}

export default App;
