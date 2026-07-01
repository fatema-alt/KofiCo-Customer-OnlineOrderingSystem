import axios from "axios";

const api = axios.create({
  baseURL: "/api", // Uses Vite proxy → http://localhost:8080/api
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Auto-attach Bearer token from localStorage on every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle 401 responses — clear stale auth data
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("customer");
      localStorage.removeItem("user_name");
      localStorage.removeItem("user_email");
      // Don't redirect here — let components handle it
    }
    return Promise.reject(error);
  }
);

export default api;