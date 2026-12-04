import { configureStore, createListenerMiddleware } from '@reduxjs/toolkit';
import authReducer, { loginSuccess, logout, updateUser } from './slices/authSlice';
import themeReducer, { toggleTheme, setTheme, setPrimaryColor } from './slices/themeSlice';
import cartReducer from './slices/cartSlice';
import { clearAuthToken, setAuthToken } from '../utils/authToken';

const applyPrimaryColor = (color) => {
  document.documentElement.style.setProperty('--color-primary', color);
};

const listener = createListenerMiddleware();

listener.startListening({
  actionCreator: loginSuccess,
  effect: (action) => {
    if (action.payload.token) {
      setAuthToken(action.payload.token);
      localStorage.removeItem('token');
    }
    if (action.payload.user != null) {
      localStorage.setItem('user', JSON.stringify(action.payload.user));
    }
  },
});

listener.startListening({
  actionCreator: logout,
  effect: () => {
    clearAuthToken();
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
});


listener.startListening({
  actionCreator: updateUser,
  effect: (action, api) => {
    localStorage.setItem('user', JSON.stringify(api.getState().auth.user));
  },
});

listener.startListening({
  actionCreator: toggleTheme,
  effect: (action, api) => {
    const { mode } = api.getState().theme;
    localStorage.setItem('theme', mode);
    document.documentElement.classList.toggle('dark', mode === 'dark');
  },
});

listener.startListening({
  actionCreator: setTheme,
  effect: (action) => {
    const mode = action.payload;
    localStorage.setItem('theme', mode);
    document.documentElement.classList.toggle('dark', mode === 'dark');
  },
});

listener.startListening({
  actionCreator: setPrimaryColor,
  effect: (action) => {
    applyPrimaryColor(action.payload);
  },
});

const store = configureStore({
  reducer: {
    auth: authReducer,
    theme: themeReducer,
    cart: cartReducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().prepend(listener.middleware),
  devTools: process.env.NODE_ENV !== 'production',
});

applyPrimaryColor(store.getState().theme.primaryColor);

export default store;
