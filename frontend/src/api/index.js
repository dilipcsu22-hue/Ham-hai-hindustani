const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const getToken = () => localStorage.getItem("hhh_token");

const headers = (extra = {}) => ({
  "Content-Type": "application/json",
  ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
  ...extra,
});

const handleRes = async (res) => {
  const data = await res.json();
  if (!data.success) throw new Error(data.message || "Something went wrong");
  return data;
};

export const api = {
  // ── Auth ──────────────────────────────────────────────────────────────────
  register: (body) =>
    fetch(`${BASE_URL}/auth/register`, { method: "POST", headers: headers(), body: JSON.stringify(body) }).then(handleRes),

  sendOTP: (contact, type) =>
    fetch(`${BASE_URL}/auth/send-otp`, { method: "POST", headers: headers(), body: JSON.stringify({ contact, type }) }).then(handleRes),

  verifyOTP: (contact, otp, type, purpose) =>
    fetch(`${BASE_URL}/auth/verify-otp`, { method: "POST", headers: headers(), body: JSON.stringify({ contact, otp, type, purpose }) }).then(handleRes),

  adminLogin: (email, password) =>
    fetch(`${BASE_URL}/auth/admin-login`, { method: "POST", headers: headers(), body: JSON.stringify({ email, password }) }).then(handleRes),

  getMe: () =>
    fetch(`${BASE_URL}/auth/me`, { headers: headers() }).then(handleRes),

  // ── Content ───────────────────────────────────────────────────────────────
  getContent: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return fetch(`${BASE_URL}/content?${qs}`, { headers: headers() }).then(handleRes);
  },

  uploadPDF: (formData) =>
    fetch(`${BASE_URL}/content/upload/pdf`, {
      method: "POST",
      headers: { ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}) },
      body: formData,
    }).then(handleRes),

  uploadVideo: (formData) =>
    fetch(`${BASE_URL}/content/upload/video`, {
      method: "POST",
      headers: { ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}) },
      body: formData,
    }).then(handleRes),

  togglePublic: (id) =>
    fetch(`${BASE_URL}/content/${id}/toggle-public`, { method: "PATCH", headers: headers() }).then(handleRes),

  deleteContent: (id) =>
    fetch(`${BASE_URL}/content/${id}`, { method: "DELETE", headers: headers() }).then(handleRes),

  downloadContent: (id) =>
    fetch(`${BASE_URL}/content/${id}/download`, { method: "POST", headers: headers() }).then(handleRes),

  // ── Payment ───────────────────────────────────────────────────────────────
  getPlans: () =>
    fetch(`${BASE_URL}/payment/plans`).then(handleRes),

  createOrder: (planId) =>
    fetch(`${BASE_URL}/payment/create-order`, { method: "POST", headers: headers(), body: JSON.stringify({ planId }) }).then(handleRes),

  verifyPayment: (data) =>
    fetch(`${BASE_URL}/payment/verify`, { method: "POST", headers: headers(), body: JSON.stringify(data) }).then(handleRes),

  getPaymentHistory: () =>
    fetch(`${BASE_URL}/payment/history`, { headers: headers() }).then(handleRes),

  // ── Admin ─────────────────────────────────────────────────────────────────
  getAdminStats: () =>
    fetch(`${BASE_URL}/admin/stats`, { headers: headers() }).then(handleRes),

  getAdminUsers: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return fetch(`${BASE_URL}/admin/users?${qs}`, { headers: headers() }).then(handleRes);
  },

  toggleUserActive: (id) =>
    fetch(`${BASE_URL}/admin/users/${id}/toggle-active`, { method: "PATCH", headers: headers() }).then(handleRes),

  getAdminPayments: () =>
    fetch(`${BASE_URL}/admin/payments`, { headers: headers() }).then(handleRes),
};
