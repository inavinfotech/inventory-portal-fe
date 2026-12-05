import axios from "axios";

const TOKEN_KEYS = ["portal_token", "adminToken", "access_token", "oms_token", "coupon_token"];
const USER_KEY = "portal_user";

export function getStoredToken() {
  for (const k of TOKEN_KEYS) {
    const val = localStorage.getItem(k);
    if (val) return val;
  }
  return null;
}

export function setStoredAuth(token, user) {
  if (token) {
    localStorage.setItem("portal_token", token);
    localStorage.setItem("adminToken", token);
  }
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    if (user.email) {
      localStorage.setItem("adminEmail", user.email);
    }
  }
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore parse error
  }
  const email = localStorage.getItem("adminEmail") || localStorage.getItem("oms_email") || localStorage.getItem("coupon_email");
  return email ? { email, full_name: "Administrator", role: "admin" } : null;
}

export function clearStoredAuth() {
  [...TOKEN_KEYS, USER_KEY, "adminEmail", "oms_email", "coupon_email", "dev_password_auth"].forEach((k) =>
    localStorage.removeItem(k)
  );
}

export function formatApiError(errOrDetail, fallback = "An unexpected error occurred") {
  const detail =
    errOrDetail && typeof errOrDetail === "object" && "response" in errOrDetail
      ? errOrDetail?.response?.data?.detail
      : errOrDetail;

  if (typeof detail === "string" && detail.trim()) return detail;
  if (Array.isArray(detail)) {
    const msgs = detail
      .map((item) => {
        if (typeof item === "string") return item;
        if (item && typeof item === "object") {
          return item.msg || item.message || JSON.stringify(item);
        }
        return String(item);
      })
      .filter(Boolean);
    if (msgs.length > 0) return msgs.join("; ");
  }
  if (detail && typeof detail === "object") {
    if (typeof detail.msg === "string" && detail.msg.trim()) return detail.msg;
    if (typeof detail.message === "string" && detail.message.trim()) return detail.message;
  }
  if (typeof errOrDetail?.message === "string" && errOrDetail.message.trim()) {
    return errOrDetail.message;
  }
  return fallback;
}

export function createPortalApiClient(baseURL, loginPath = "/login") {
  const client = axios.create({
    baseURL,
    timeout: 20000,
  });

  client.interceptors.request.use((config) => {
    const token = getStoredToken();
    if (token) {
      config.headers = config.headers || {};
      if (!config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  });

  client.interceptors.response.use(
    (resp) => resp,
    (error) => {
      if (error?.response?.status === 401) {
        clearStoredAuth();
        if (typeof window !== "undefined" && !window.location.pathname.endsWith(loginPath)) {
          window.location.assign(loginPath);
        }
      }
      return Promise.reject(error);
    }
  );

  return client;
}

