import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import userReducer from "./user";
import { productSlice, relatedProductSlice } from "./productSlice";
import { userApi } from "../services/api";
import { cartApi } from "../services/cart";
import { persistStore, persistReducer } from "redux-persist";
import storage from "redux-persist/lib/storage";
import { combineReducers } from "redux";
import { carterReducer } from "./cart";
import consentReducer from "./consentSlice";
import { consentApi } from "@/services/consentapi";

const persistConfig = {
  key: "root",
  storage,

  blacklist: [
    "user",
    userApi.reducerPath,
    cartApi.reducerPath,
    consentApi.reducerPath,
  ],
};

const rootReducer = combineReducers({
  user: userReducer,
  carte: carterReducer,
  product: productSlice.reducer,
  relatedProduct: relatedProductSlice.reducer,
  consent: consentReducer,
  [userApi.reducerPath]: userApi.reducer,
  [cartApi.reducerPath]: cartApi.reducer,
  [consentApi.reducerPath]: consentApi.reducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
      immutableCheck: false,
      ignoredActions: [
        "userApi/fulfilled",
        "userApi/pending",
        "userApi/rejected",
        "cartApi/fulfilled",
        "cartApi/pending",
        "cartApi/rejected",
      ],
    }).concat(userApi.middleware, cartApi.middleware, consentApi.middleware),
});

// Enables refetchOnFocus / refetchOnReconnect for queries that opt in
// (e.g. the market open/closed status).
setupListeners(store.dispatch);

export const persistor = persistStore(store);
export default store;
