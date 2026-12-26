import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useCreateUserMutation } from "../../services/api";
import { toast } from "react-toastify";

import Auth from "./component/Auths";
import { InputField } from "./component/InputField";

const CUSTOMER_ROLE = 2001;

const UserSignUp = () => {
  // A shared link looks like /sign-up?ref=NSHABC234 and pre-fills the code.
  const [searchParams] = useSearchParams();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    password: "",
    confirmPassword: "",
    referralCode: (searchParams.get("ref") || "").trim().toUpperCase(),
  });

  const [passwordError, setPasswordError] = useState("");
  const [createUser, { isLoading }] = useCreateUserMutation();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value.trim() || "",
    }));

    if (name === "password" || name === "confirmPassword") {
      if (name === "password" && value.length < 6) {
        setPasswordError("Password must be at least 6 characters");
      } else if (name === "confirmPassword" && value !== formData.password) {
        setPasswordError("Passwords do not match");
      } else {
        setPasswordError("");
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (passwordError || isLoading) return;

    const postDataInfo = {
      first_name: formData.firstName,
      last_name: formData.lastName,
      email: formData.email,
      password: formData.confirmPassword,
      phone_number: formData.phoneNumber,
      role: CUSTOMER_ROLE,
      ...(formData.referralCode && { referral_code: formData.referralCode }),
    };

    createUser(postDataInfo)
      .then((res) => {
        if (res.data) {
          toast.success(
            "OTP sent to your email. Please verify to complete registration.",
          );
          // Email is carried via router state, not localStorage — it only
          // needs to survive the single navigation to the OTP screen.
          navigate("/verify-otp", { state: { email: formData.email } });
        } else {
          toast.error(res.error?.data?.message || "Registration failed");
        }
      })
      .catch(() => {
        toast.error("An error occurred during registration");
      });
  };

  return (
    <Auth
      title="Experience the the modern way to shop"
      subtitle="Please provide your information to continue shopping with Us."
      buttonText="Login"
      buttonPath="/sign-in"
      formSide="right"
    >
      <form className="bg-white rounded-lg" onSubmit={handleSubmit}>
        <div className="flex flex-col md:flex-row gap-5 py-2">
          <InputField
            label="First Name"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            placeholder="Enter your first name"
            required
          />

          <InputField
            label="Last Name"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            placeholder="Enter your last name"
            required
          />
        </div>

        <div className="py-2">
          <InputField
            label="Email Address"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter your email"
            required
          />
        </div>

        <div className="py-2">
          <InputField
            label="Phone Number"
            name="phoneNumber"
            type="tel"
            value={formData.phoneNumber}
            onChange={handleChange}
            placeholder="e.g. 08031234567"
            required
          />
        </div>
        <div className="py-2">
          <InputField
            label="Referral Code (optional)"
            name="referralCode"
            value={formData.referralCode}
            onChange={handleChange}
            placeholder="Have a code from a friend?"
          />
        </div>

        <div className="flex flex-col md:flex-row gap-5 py-2">
          <InputField
            label="Password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Enter your Password"
            required
            error={passwordError}
          />

          <InputField
            label="Confirm Password"
            name="confirmPassword"
            type="password"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Confirm your Password"
            required
            error={passwordError}
          />
        </div>

        <div className="text-[#121212/50] font-workSans text-[12px]">
          By creating an account, you agree to Nushopa&apos;s{" "}
          <a href="/terms-and-conditions" className="text-mainGreen">
            Terms &amp; Conditions
          </a>{" "}
          and{" "}
          <a href="/privacy-policy" className="text-mainGreen">
            Privacy Policy
          </a>
          .
        </div>

        <button
          type="submit"
          className="bg-mainGreen w-full text-white py-3 px-5 rounded-md hover:bg-green-600 mt-4 transition-colors"
          disabled={isLoading}
        >
          {isLoading ? "Sending OTP..." : "Create an Account"}
        </button>
      </form>
    </Auth>
  );
};

export default UserSignUp;
