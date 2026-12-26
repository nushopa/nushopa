import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { handleUnauthorized } from "./sessionGuard";

// 401s from these are about credentials/OTPs, not an ended session.
const AUTH_FLOW_ENDPOINTS = new Set([
  "loginUser",
  "requestPhoneOtp",
  "verifyPhoneOtp",
  "logoutUser",
  "createUser",
  "verifyRegistrationOTP",
  "resendRegistrationOTP",
  "verifyOTP",
  "forgottenPassword",
  "resetPassword",
  "getProfile",
]);

export const baseQueryWithSession = (options) => {
  const rawBaseQuery = fetchBaseQuery(options);
  return async (args, api, extraOptions) => {
    const result = await rawBaseQuery(args, api, extraOptions);
    if (
      result.error?.status === 401 &&
      !AUTH_FLOW_ENDPOINTS.has(api.endpoint)
    ) {
      handleUnauthorized({ getState: api.getState, dispatch: api.dispatch });
    }
    return result;
  };
};