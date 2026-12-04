import { fetchBaseQuery, createApi } from "@reduxjs/toolkit/query/react";

export const cartApi = createApi({
  reducerPath: "cartApi",
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_BASE_URL,
    credentials: "include", // ← NEW: include credentials for cook
  }),
  tagTypes: ["Cart"],
  endpoints: (builder) => ({
    getCarts: builder.query({
      query: (userId) => `cart/get/${userId}`,
      providesTags: ["Cart"],
      refetchOnMountOrArgChange: true,
    }),

    addToCart: builder.mutation({
      query: (data) => ({
        url: "cart/add",
        method: "POST",
        body: {
          customer_id: data.customer_id,
          product_id: data.product_id,
          ...(data.price_option_id
            ? { price_option_id: data.price_option_id }
            : {}),
        },
      }),
      invalidatesTags: ["Cart"],
      async onQueryStarted(data, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          cartApi.util.updateQueryData(
            "getCarts",
            data.customer_id,
            (draft) => {
              const optionId = data.price_option_id ?? null;
              const existing = draft.cart.find(
                (item) =>
                  String(item.product_id?._id) === String(data.product_id) &&
                  String(item.price_option_id ?? "") === String(optionId ?? ""),
              );
              if (existing) {
                existing.product_quatity += 1;
                return;
              }

              draft.cart.push({
                _id: `pending-${data.product_id}-${optionId ?? "default"}`,
                product_id:
                  data.product ??
                  {
                    _id: data.product_id,
                    product_price: data.unit_price,
                  },
                product_quatity: 1,
                price_option_id: optionId,
                unit_price: data.unit_price,
                price_option_label: data.price_option_label,
              });
            },
          ),
        );
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
    }),

    // "Continue" on a suggested ingredient list: puts the whole list in the cart.
    addIngredientListToCart: builder.mutation({
      query: (listId) => ({
        url: `ingredients/${listId}/add-to-cart`,
        method: "POST",
      }),
      invalidatesTags: ["Cart"],
    }),

    // "Continue" on a list the cooking assistant suggested: [{ product_id, quantity }].
    addAssistantItemsToCart: builder.mutation({
      query: (items) => ({
        url: "ingredients/assistant/add-to-cart",
        method: "POST",
        body: { items },
      }),
      invalidatesTags: ["Cart"],
    }),

    increment: builder.mutation({
      query: (id) => ({
        url: "cart/inc",
        method: "PUT",
        body: id,
      }),
      invalidatesTags: ["Cart"],
      async onQueryStarted({ id }, { dispatch, getState, queryFulfilled }) {
        const userId = getState().user?.user?._id;
        const patch = userId
          ? dispatch(
              cartApi.util.updateQueryData("getCarts", userId, (draft) => {
                const item = draft.cart.find(
                  (cartItem) => cartItem._id === id,
                );
                if (item) item.product_quatity += 1;
              }),
            )
          : null;
        try {
          await queryFulfilled;
        } catch {
          patch?.undo();
        }
      },
    }),

    decrement: builder.mutation({
      query: (id) => ({
        url: "cart/dec",
        method: "PUT",
        body: id,
      }),
      invalidatesTags: ["Cart"],
      async onQueryStarted({ id }, { dispatch, getState, queryFulfilled }) {
        const userId = getState().user?.user?._id;
        const patch = userId
          ? dispatch(
              cartApi.util.updateQueryData("getCarts", userId, (draft) => {
                const index = draft.cart.findIndex(
                  (cartItem) => cartItem._id === id,
                );
                if (index === -1) return;
                if (draft.cart[index].product_quatity <= 1) {
                  draft.cart.splice(index, 1);
                } else {
                  draft.cart[index].product_quatity -= 1;
                }
              }),
            )
          : null;
        try {
          await queryFulfilled;
        } catch {
          patch?.undo();
        }
      },
    }),

    // delete single cart
    deleteSingleCart: builder.mutation({
      query: (id) => ({
        url: "/cart/delete", // Adjust the endpoint according to your API
        method: "DELETE",
        body: id,
      }),
      invalidatesTags: ["Cart"],
      async onQueryStarted({ id }, { dispatch, getState, queryFulfilled }) {
        const userId = getState().user?.user?._id;
        const patch = userId
          ? dispatch(
              cartApi.util.updateQueryData("getCarts", userId, (draft) => {
                draft.cart = draft.cart.filter(
                  (cartItem) => cartItem._id !== id,
                );
              }),
            )
          : null;
        try {
          await queryFulfilled;
        } catch {
          patch?.undo();
        }
      },
    }),
  }),
});

export const {
  useGetCartsQuery,
  useAddToCartMutation,
  useAddIngredientListToCartMutation,
  useAddAssistantItemsToCartMutation,
  useDecrementMutation,
  useIncrementMutation,
  useDeleteSingleCartMutation,
} = cartApi;
