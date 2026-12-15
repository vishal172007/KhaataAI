import axios from "axios";

const api = axios.create({
  baseURL: "/api",
});

// Attach JWT token to every request automatically
api.interceptors.request.use((config) => {
  const employer = JSON.parse(localStorage.getItem("khaataai_employer") || "null");
  if (employer?.token) {
    config.headers.Authorization = `Bearer ${employer.token}`;
  }
  return config;
});

// Auto logout on 401
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("khaataai_employer");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;
