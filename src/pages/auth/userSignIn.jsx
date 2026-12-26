import { useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  useRequestPhoneOtpMutation,
  useVerifyPhoneOtpMutation,
} from "../../services/api";
import { addUser } from "../../redux/user";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";

import Auth from "./component/Auths";
import OtpBoxes from "../../components/atoms/otpInput/OtpBoxes";

const CUSTOMER_ROLE = 2001;

const COUNTRY_CODES = [
  { code: "NG", flag: "🇳🇬", name: "Nigeria", dial: "+234" },
  { code: "GH", flag: "🇬🇭", name: "Ghana", dial: "+233" },
  { code: "KE", flag: "🇰🇪", name: "Kenya", dial: "+254" },
  { code: "ZA", flag: "🇿🇦", name: "South Africa", dial: "+27" },
  { code: "US", flag: "🇺🇸", name: "United States", dial: "+1" },
  { code: "CA", flag: "🇨🇦", name: "Canada", dial: "+1" },
  { code: "GB", flag: "🇬🇧", name: "United Kingdom", dial: "+44" },
  { code: "IN", flag: "🇮🇳", name: "India", dial: "+91" },
  { code: "AE", flag: "🇦🇪", name: "United Arab Emirates", dial: "+971" },
];

const buildPhoneNumber = (countryCode, rawPhone) => {
  const country =
    COUNTRY_CODES.find((item) => item.code === countryCode) ||
    COUNTRY_CODES[0];
  const local = String(rawPhone || "")
    .replace(/\D/g, "")
    .replace(/^0+/, "");
  if (!local) return { error: "Phone number is required" };
  if (country.code === "NG") {
    if (!/^[789][01]\d{8}$/.test(local)) {
      return { error: "Enter a valid Nigerian phone number" };
    }
  } else {
    const digits = `${country.dial}${local}`.replace(/\D/g, "");
    if (digits.length < 8 || digits.length > 15) {
      return { error: "Enter a valid phone number" };
    }
  }
  return { phoneNumber: `${country.dial}${local}` };
};

const UserSignIn = () => {
  const { isLoggedIn, sessionChecked, user: sessionUser } = useSelector(
    (state) => state.user,
  );
  const [phone, setPhone] = useState("");
  const [countryCode, setCountryCode] = useState("NG");
  const [otpSent, setOtpSent] = useState(false);
  const [otpPhone, setOtpPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [resendIn, setResendIn] = useState(0);
  const [phoneError, setPhoneError] = useState("");
  const [devCode, setDevCode] = useState(null);
  const [otpDelivery, setOtpDelivery] = useState(null);

  const [requestPhoneOtp, { isLoading: isSendingOtp }] =
    useRequestPhoneOtpMutation();
  const [verifyPhoneOtp, { isLoading: isVerifyingOtp }] =
    useVerifyPhoneOtpMutation();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  useEffect(() => {
    if (resendIn <= 0) return undefined;
    const timer = setTimeout(() => {
      setResendIn((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  // Already signed in as a customer, so skip the form and go where they were
  // headed (only same-site paths are followed).
  if (
    sessionChecked &&
    isLoggedIn &&
    Number(sessionUser?.role) === CUSTOMER_ROLE
  ) {
    const from = location.state?.from;
    const dest =
      typeof from === "string" && from.startsWith("/") && !from.startsWith("//")
        ? from
        : "/";
    return <Navigate to={dest} replace />;
  }

  const finishLogin = (res) => {
    if (Number(res?.user?.role) !== CUSTOMER_ROLE) {
      toast.error("This account can't sign in to the store.");
      return;
    }

    // Web: backend already set the httpOnly access-token cookie via
    // Set-Cookie. We only keep the user object, and only in Redux.
    dispatch(addUser(res.user));

    toast.success("Logged in successfully");
    // Only follow same-site paths, so a crafted state can't redirect away.
    const from = location.state?.from;
    const target =
      typeof from === "string" && from.startsWith("/") && !from.startsWith("//")
        ? from
        : "/";
    navigate(target, { replace: true });
  };

  const requestPhoneCode = async (phoneNumber) => {
    if (isSendingOtp) return;
    setPhoneError("");
    try {
      const res = await requestPhoneOtp({
        phoneNumber,
        scope: "customer",
      }).unwrap();
      setOtpPhone(phoneNumber);
      setOtp("");
      setOtpSent(true);
      setDevCode(res?.devCode ?? null);
      setOtpDelivery(res?.delivery ?? null);
      setResendIn(res?.resendAfterSeconds ?? 30);
      toast.success(res?.message || "Verification code sent to your phone.");
    } catch (err) {
      setPhoneError(
        err?.data?.message ||
          "Unable to send verification code. Please try again.",
      );
    }
  };

  const handleVerifyPhone = async () => {
    if (isVerifyingOtp) return;
    if (!/^\d{6}$/.test(otp)) {
      setPhoneError("Enter the 6-digit verification code");
      return;
    }

    setPhoneError("");
    try {
      const res = await verifyPhoneOtp({
        phoneNumber: otpPhone,
        otp,
        scope: "customer",
      }).unwrap();
      finishLogin(res);
    } catch (err) {
      setPhoneError(
        err?.data?.message || "Invalid or expired verification code.",
      );
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (otpSent) {
      void handleVerifyPhone();
      return;
    }
    if (isSendingOtp) return;
    setPhoneError("");
    const built = buildPhoneNumber(countryCode, phone);
    if (built.error) {
      setPhoneError(built.error);
      return;
    }
    void requestPhoneCode(built.phoneNumber);
  };

  const otpPrompt = devCode
    ? "Enter the 6-digit development code below."
    : otpDelivery === "email"
      ? "Enter the 6-digit verification code we sent to your email."
      : `Enter the 6-digit verification code we sent to ${otpPhone}.`;

  return (
    <Auth
      title="Welcome Back"
      subtitle="Don't have an account click to create an account with us today."
      buttonText="Sign Up"
      buttonPath="/sign-up"
      formSide="left"
    >
      <form className="bg-white rounded-lg " onSubmit={handleSubmit}>
        {otpSent ? (
          <>
            <div className="space-y-4 pt-2">
              <p className="text-sm text-gray-600">{otpPrompt}</p>

              {devCode && (
                <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-800">
                  Development login code:{" "}
                  <span className="font-semibold">{devCode}</span>
                </p>
              )}

              <div className="space-y-2">
                <label className="block text-start text-sm font-medium text-gray-700">
                  Verification Code <span className="text-red-500">*</span>
                </label>
                <OtpBoxes
                  value={otp}
                  onChange={(code) => {
                    setOtp(code);
                    if (phoneError) setPhoneError("");
                  }}
                  hasError={Boolean(phoneError)}
                  disabled={isVerifyingOtp}
                />
                {phoneError && (
                  <p className="text-center text-sm text-red-600">{phoneError}</p>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 text-sm">
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setOtp("");
                    setPhoneError("");
                    setDevCode(null);
                    setOtpDelivery(null);
                    setResendIn(0);
                  }}
                  className="text-gray-600 hover:text-gray-900"
                >
                  Use a different number
                </button>
                {resendIn > 0 ? (
                  <span className="text-gray-500">
                    Resend code in {resendIn}s
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => void requestPhoneCode(otpPhone)}
                    disabled={isSendingOtp}
                    className="text-mainGreen font-semibold hover:underline disabled:opacity-50"
                  >
                    {isSendingOtp ? "Sending..." : "Resend code"}
                  </button>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="bg-mainGreen w-full text-center text-white py-3 px-5 rounded-md hover:bg-green-600 mt-4 transition-colors disabled:opacity-60"
              disabled={isVerifyingOtp || otp.length !== 6}
            >
              {isVerifyingOtp ? "Verifying..." : "Verify & Login"}
            </button>
          </>
        ) : (
          <>
            <div className="pt-2">
              <p className="mb-4 text-center text-sm text-gray-600">
                Let&apos;s start with your phone number
              </p>
              <div className="flex items-start gap-2">
                <select
                  aria-label="Country code"
                  value={countryCode}
                  onChange={(e) => {
                    setCountryCode(e.target.value);
                    if (phoneError) setPhoneError("");
                  }}
                  className="w-[112px] shrink-0 rounded-lg border border-gray-300 bg-white px-2 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                >
                  {COUNTRY_CODES.map((country) => (
                    <option key={country.code} value={country.code}>
                      {country.flag} {country.dial}
                    </option>
                  ))}
                </select>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  required
                  autoComplete="tel-national"
                  placeholder="Enter phone number"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (phoneError) setPhoneError("");
                  }}
                  className={`w-full rounded-lg border px-3 py-2 text-sm outline-none transition-all duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 ${
                    phoneError
                      ? "border-red-500 bg-red-50"
                      : "border-gray-300 bg-white hover:border-gray-400"
                  }`}
                />
              </div>
              {phoneError && (
                <p className="mt-1 text-sm text-red-600">{phoneError}</p>
              )}
              <p className="mt-2 text-sm text-gray-500">
                We&apos;ll send a 6-digit verification code to this number.
              </p>
            </div>

            <button
              type="submit"
              className="bg-mainGreen w-full text-center text-white py-3 px-5 rounded-md hover:bg-green-600 mt-4 transition-colors disabled:opacity-60"
              disabled={isSendingOtp}
            >
              {isSendingOtp ? "Sending..." : "Login"}
            </button>
          </>
        )}
      </form>
    </Auth>
  );
};

export default UserSignIn;
