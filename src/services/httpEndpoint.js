export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/api/auth/login",
    REGISTER: "/api/auth/register",
    LOGOUT: "/api/auth/logout",
    REFRESH: "/api/auth/refresh",
    ME: "/api/auth/me",
    FORGOT_PASSWORD: "/api/auth/forgot-password",
    VERIFY_OTP: "/api/auth/verify-otp",
    RESET_PASSWORD: "/api/auth/reset-password",
    CHANGE_PASSWORD: "/api/auth/change-password",
    VERIFY_EMAIL: "/api/auth/verify-email",
  },



  USERS: {
    PROFILE: "/api/users/profile",
    UPDATE_PROFILE: "/api/users/profile",
    CHANGE_PASSWORD: "/api/auth/change-password",
    LIST: "/api/users",
    BY_ID: (id) => `/api/users/${id}`,
    STATUS: (id) => `/api/users/${id}/status`,
    DELETE: (id) => `/api/users/${id}`,
  },

  SETTINGS: {
    MODERATORS: "/api/settings/moderators",
    MODERATOR_BY_ID: (id) => `/api/settings/moderators/${id}`,
  },



  CONTACT: {
    SEND: "/contact",
  },

  SERVICES: {
    LIST: "/api/services",
    BY_ID: (id) => `/api/services/${id}`,
    IMAGE_BY_ID: (imageId) => `/api/services/images/${imageId}`,
  },

  ADS: {
    LIST: "/api/ads",
    BY_ID: (id) => `/api/ads/${id}`,
    IMAGE_BY_ID: (imageId) => `/api/ads/images/${imageId}`,
  },

  CATEGORIES: {
    LIST: "/api/categories",
    REORDER: "/api/categories/reorder",
    BY_ID: (id) => `/api/categories/${id}`,
    SUBCATEGORIES: (categoryId) => `/api/categories/${categoryId}/subcategories`,
    SUBCATEGORIES_REORDER: (categoryId) =>
      `/api/categories/${categoryId}/subcategories/reorder`,
    SUBCATEGORY_BY_ID: (categoryId, subCategoryId) =>
      `/api/categories/${categoryId}/subcategories/${subCategoryId}`,
  },

  CHAT: {
    LIST: "/api/messages",
    THREAD: (id) => `/api/messages/${id}`,
    SEND: "/api/messages",
    DELETE: (id) => `/api/messages/${id}`,
  },

  PRODUCTS: {
    LIST: "/products",
    BY_ID: (id) => `/products/${id}`,
  },

  ORDERS: {
    LIST: "/api/bookings",
    BY_ID: (id) => `/api/bookings/${id}`,
  },

  BOOKINGS: {
    LIST: "/api/bookings",
    ADMIN_LIST: "/api/bookings/admin",
    BY_ID: (id) => `/api/bookings/${id}`,
    CANCEL: (id) => `/api/bookings/${id}/cancel`,
    CHECKOUT: (id) => `/api/bookings/${id}/checkout`,
    CONFIRM_CHECKOUT: '/api/bookings/checkout/confirm',
    STATUS: (id) => `/api/bookings/${id}/status`,
    MATERIALS: (id) => `/api/bookings/${id}/materials`,
  },

  EMAILS: {
    LIST: "/emails",
  },

  LEADS: {
    LIST: "/leads",
    BY_ID: (id) => `/leads/${id}`,
  },

  BLOG: {
    LIST: "/api/blogs",
    BY_ID: (id) => `/api/blogs/${id}`,
  },

  REVIEWS: {
    LIST: "/api/reviews",
    ADMIN_LIST: "/api/reviews/admin",
    BY_ID: (id) => `/api/reviews/${id}`,
  },

  JOBS: {
    LIST: "/jobs",
    BY_ID: (id) => `/jobs/${id}`,
  },

  CASE_STUDIES: {
    LIST: "/case-studies",
    BY_ID: (id) => `/case-studies/${id}`,
  },

  PRICING: {
    LIST: "/pricing",
  },

  MARKETPLACE_ORDERS: {
    LIST: "/marketplace-orders",
  },

  ADMIN: {
    STATS: "/admin/stats",
  },

  DASHBOARD: {
    OVERVIEW: "/api/dashboard/overview",
  },
};

export default API_ENDPOINTS;
