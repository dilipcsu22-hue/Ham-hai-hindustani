import axios from "axios";

const BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const TOKEN_KEY = "hhh_token";

const api = axios.create({ baseURL: BASE, timeout: 60000 });

// Attach JWT
api.interceptors.request.use(cfg => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

// Unwrap success / throw on failure
api.interceptors.response.use(
  res => res.data,
  err => Promise.reject(new Error(err.response?.data?.message || err.message || "Network error"))
);

// ── Auth ─────────────────────────────────────────────────────────────────────
export const authAPI = {
  sendOTP:    (contact, type, purpose) => api.post("/auth/send-otp", { contact, type, purpose }),
  register:   (body)                   => api.post("/auth/register", body),
  login:      (contact, otp, type)     => api.post("/auth/login",    { contact, otp, type }),
  adminLogin: (email, password)        => api.post("/auth/admin-login", { email, password }),
  me:         ()                       => api.get("/auth/me"),
  logout:     ()                       => api.post("/auth/logout"),
  refresh:    (refreshToken)           => api.post("/auth/refresh", { refreshToken }),
};

// ── Content ──────────────────────────────────────────────────────────────────
export const contentAPI = {
  list:         (params)   => api.get("/content", { params }),
  uploadPDF:    (fd)       => api.post("/content/upload/pdf",   fd, { headers:{"Content-Type":"multipart/form-data"}, timeout:120000 }),
  uploadVideo:  (fd)       => api.post("/content/upload/video", fd, { headers:{"Content-Type":"multipart/form-data"}, timeout:600000 }),
  togglePublic: (id)       => api.patch(`/content/${id}/toggle-public`),
  update:       (id, body) => api.patch(`/content/${id}`, body),
  delete:       (id)       => api.delete(`/content/${id}`),
  download:     (id)       => api.post(`/content/${id}/download`),
  view:         (id)       => api.post(`/content/${id}/view`),
};

// ── Payment ──────────────────────────────────────────────────────────────────
export const paymentAPI = {
  plans:       ()     => api.get("/payment/plans"),
  createOrder: (plan) => api.post("/payment/create-order", { planId:plan }),
  verify:      (data) => api.post("/payment/verify", data),
  history:     ()     => api.get("/payment/history"),
};

// ── Admin ─────────────────────────────────────────────────────────────────────
export const adminAPI = {
  stats:            ()       => api.get("/admin/stats"),
  users:            (params) => api.get("/admin/users", { params }),
  toggleUserActive: (id)     => api.patch(`/admin/users/${id}/toggle-active`),
  payments:         ()       => api.get("/admin/payments"),
};

export default api;
