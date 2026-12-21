import { createSlice } from "@reduxjs/toolkit";

const userSlice = createSlice({
  name: "user",
  initialState: {
    isLoggedIn: false,
    user: null,
    sessionChecked: false,
    // true when the startup check couldn't reach the server (as opposed to the
    // server saying "no session"). The user is NOT treated as logged out.
    sessionError: false,
  },
  reducers: {
    addUser: (state, { payload }) => {
      state.isLoggedIn = true;
      state.user = payload;
      state.sessionChecked = true;
      state.sessionError = false;
    },
    createUser: (state, { payload }) => {
      state.isLoggedIn = true;
      state.user = payload;
      state.sessionChecked = true;
      state.sessionError = false;
    },
    clearUser: (state) => {
      state.isLoggedIn = false;
      state.user = null;
      state.sessionChecked = true;
      state.sessionError = false;
    },
    sessionCheckFailed: (state) => {
      state.sessionChecked = true;
      state.sessionError = true;
    },
  },
});

export const { addUser, createUser, clearUser, sessionCheckFailed } =
  userSlice.actions;
export default userSlice.reducer;