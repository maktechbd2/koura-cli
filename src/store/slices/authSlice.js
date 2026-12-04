import { createSlice } from "@reduxjs/toolkit";
import { clearAuthToken, getAuthToken, setAuthToken } from "../../utils/authToken";

const UNAUTHENTICATED = {
  user: null,
  isAuthenticated: false,
  token: null,
  loading: false,
};

const isTokenExpired = (token) => {
  try {
    // JWT uses base64url — replace url-safe chars before atob()
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64));
    return typeof payload?.exp === "number" && payload.exp * 1000 < Date.now();
  } catch {
    return true; // treat malformed/non-JWT tokens as expired
  }
};

const readStoredToken = () => {
  const cookieToken = getAuthToken();
  if (cookieToken) {
    return cookieToken;
  }

  // Migrate legacy localStorage tokens into the JS cookie once.
  const legacyToken = localStorage.getItem("token");
  if (legacyToken) {
    setAuthToken(legacyToken);
    localStorage.removeItem("token");
    return legacyToken;
  }

  return null;
};

const loadAuthState = () => {
  try {
    const token = readStoredToken();
    const user = JSON.parse(localStorage.getItem("user") || "null");

    if (!user) {
      return UNAUTHENTICATED;
    }

    if (token && isTokenExpired(token)) {
      clearAuthToken();
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      return UNAUTHENTICATED;
    }

    return { user, isAuthenticated: true, token: token || null, loading: false };
  } catch {
    return UNAUTHENTICATED;
  }
};


const authSlice = createSlice({
  name: "auth",
  initialState: loadAuthState(),
  reducers: {
    loginSuccess: (state, action) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
      state.loading = false;
    },

    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
    },

    setLoading: (state, action) => {
      state.loading = action.payload;
    },

    updateUser: (state, action) => {
      state.user = { ...state.user, ...action.payload };
    },
  },
});

export const { loginSuccess, logout, setLoading, updateUser } =
  authSlice.actions;

export default authSlice.reducer;

export const selectUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectToken = (state) => state.auth.token;
export const selectAuthLoading = (state) => state.auth.loading;
export const selectIsAdmin = (state) => {
  const user = state.auth.user;
  if (!user) {
    return false;
  }

  const role = String(user.role || '').toLowerCase();
  if (role === 'admin' || role === 'moderator') {
    return true;
  }
  if (role === 'user') {
    return false;
  }

  return /admin/i.test(user.email || '');
};

