import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithSession } from "../lib/baseQueryWithSession";
export const userApi = createApi({
  reducerPath: "userApi",
  tagTypes: ["User", "Advert", "Store", "Referral"],
  baseQuery: baseQueryWithSession({
    baseUrl: import.meta.env.VITE_BASE_URL,
    credentials: "include",
  }),

  endpoints: (builder) => ({
    // CHANGED: was `product/get/${id}`. The backend route is GET /product/:id
    // and responds with `{ product }`.
    singleProduct: builder.query({
      query: (id) => `product/${id}`,
    }),
    getProfile: builder.query({
      query: () => "profile",
    }),
    // CHANGED: backend filters on `q`, not `product_cat`.
    relatedProducts: builder.query({
      query: (productCat) => `product?q=${encodeURIComponent(productCat)}`,
    }),
    addressBook: builder.query({
      query: (customer_id) => `checkout/price/${customer_id}`,
    }),
    loginUser: builder.mutation({
      query: (data) => ({ url: "login", method: "POST", body: data }),
    }),
    requestPhoneOtp: builder.mutation({
      query: (data) => ({
        url: "auth/phone-login/request-otp",
        method: "POST",
        body: data,
      }),
    }),
    verifyPhoneOtp: builder.mutation({
      query: (data) => ({
        url: "auth/phone-login/verify-otp",
        method: "POST",
        body: data,
      }),
    }),
    forgottenPassword: builder.mutation({
      query: (data) => ({
        url: "customers/forget",
        method: "POST",
        body: data,
      }),
    }),
    verifyOTP: builder.mutation({
      query: (data) => ({
        url: "customers/verify",
        method: "POST",
        body: data,
      }),
    }),
    resetPassword: builder.mutation({
      query: (data) => ({
        url: "customers/update",
        method: "POST",
        body: data,
      }),
    }),
    addReview: builder.mutation({
      query: (data) => ({ url: "review/review", method: "POST", body: data }),
    }),
    subscribeNewsletter: builder.mutation({
      query: (data) => ({ url: "news/subscribe", method: "POST", body: data }),
    }),
    checkout: builder.mutation({
      query: (data) => ({ url: "checkout/price", method: "POST", body: data }),
    }),
    addOrder: builder.mutation({
      query: ({ data }) => ({ url: `order`, method: "POST", body: data }),
    }),

    // ── Payment / Paystack flow ─────────────────────────────────────────
    initializePayment: builder.mutation({
      query: (data) => ({
        url: "payment/initialize",
        method: "POST",
        body: data,
      }),
    }),
    getOrderStatus: builder.query({
      query: (reference) => `payment/status/${reference}`,
    }),

    addContact: builder.mutation({
      query: ({ data }) => ({
        url: "/contact/contact",
        method: "POST",
        body: data,
      }),
    }),

    // create user - sends OTP, no session yet
    createUser: builder.mutation({
      query: (data) => ({ url: "create", method: "POST", body: data }),
    }),
    // OTP verification for registration — backend sets the httpOnly cookie.
    verifyRegistrationOTP: builder.mutation({
      query: (data) => ({ url: "verify-otp", method: "POST", body: data }),
    }),
    resendRegistrationOTP: builder.mutation({
      query: (data) => ({ url: "resend-otp", method: "POST", body: data }),
    }),

    // Referral programme: my code, progress and rewards
    getMyReferrals: builder.query({
      query: () => "referral/me",
      providesTags: ["Referral"],
    }),
    // Enter someone else's code (only before the first order)
    applyReferralCode: builder.mutation({
      query: (code) => ({ url: "referral/apply", method: "POST", body: { code } }),
      invalidatesTags: ["Referral"],
    }),
    // Where the data reward is sent
    setReferralPhone: builder.mutation({
      query: (phone_number) => ({ url: "referral/phone", method: "PUT", body: { phone_number } }),
      invalidatesTags: ["Referral"],
    }),
    claimReferralReward: builder.mutation({
      query: (id) => ({ url: `referral/rewards/${id}/claim`, method: "POST" }),
      invalidatesTags: ["Referral"],
    }),

    saveConsent: builder.mutation({
      query: (data) => ({ url: "consent", method: "POST", body: data }),
    }),

    // Suggested ingredient lists built by the admin
    getIngredientLists: builder.query({
      query: () => "ingredients",
    }),
    getIngredientList: builder.query({
      query: (id) => `ingredients/${id}`,
    }),

    // Chat with the cooking assistant. Send the whole conversation; get back
    // { reply, proposal } where proposal is a list built from store products.
    askIngredientAssistant: builder.mutation({
      query: (messages) => ({
        url: "ingredients/assistant",
        method: "POST",
        body: { messages },
      }),
    }),

    // Public: is the market open? (admin can close it)
    getStoreStatus: builder.query({
      query: () => "store/status",
      providesTags: ["Store"],
    }),

    // type: "normal" (carousel banners) | "promotion" (popup ads)
    getAdverts: builder.query({
      query: (type) => (type ? `adverts?type=${type}` : "adverts"),
      providesTags: ["Advert"],
    }),

    // Blacklists the current access token server-side and clears the cookie.
    logoutUser: builder.mutation({
      query: () => ({ url: "logout", method: "POST" }),
    }),
  }),
});

export const {
  useGetMyReferralsQuery,
  useApplyReferralCodeMutation,
  useSetReferralPhoneMutation,
  useClaimReferralRewardMutation,
  useLoginUserMutation,
  useRequestPhoneOtpMutation,
  useVerifyPhoneOtpMutation,
  useCreateUserMutation,
  useCheckoutMutation,
  useAddressBookQuery,
  useSingleProductQuery,
  useRelatedProductsQuery,
  useAddOrderMutation,
  useInitializePaymentMutation,
  useGetOrderStatusQuery,
  useAddContactMutation,
  useSubscribeNewsletterMutation,
  useForgottenPasswordMutation,
  useVerifyOTPMutation,
  useResetPasswordMutation,
  useAddReviewMutation,
  useVerifyRegistrationOTPMutation,
  useResendRegistrationOTPMutation,
  useLogoutUserMutation,
  useGetAdvertsQuery,
  useGetStoreStatusQuery,
  useGetIngredientListsQuery,
  useGetIngredientListQuery,
  useAskIngredientAssistantMutation,
  useSaveConsentMutation,
  useLazyGetProfileQuery,
  useGetProfileQuery,
} = userApi;
