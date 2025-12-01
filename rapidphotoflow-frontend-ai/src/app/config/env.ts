export const env = {
  // Base URL without trailing slash - routes will add /v1/...
  BASE_URL: import.meta.env.VITE_BASE_URL || "http://localhost:3000/api",
  API_URL: import.meta.env.VITE_API_URL || "http://localhost:3000",
  APP_ENV: import.meta.env.VITE_APP_ENV || "development",
};
