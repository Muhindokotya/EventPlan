const TOKEN_KEY = "eventplan_token";

const RUNTIME_API_URL =
  typeof window !== "undefined" ? window.__EVENTPLAN_CONFIG__?.API_URL : "";
const RAW_BASE_URL =
  RUNTIME_API_URL || import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const API_BASE_URL = RAW_BASE_URL.replace(/\/+$/, "");

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

function buildUrl(path, params) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const fullUrl = `${API_BASE_URL}${normalizedPath}`;

  try {
    const url = new URL(fullUrl);
    if (params && typeof params === "object") {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          url.searchParams.set(key, String(value));
        }
      });
    }
    return url.toString();
  } catch {
    if (!params || typeof params !== "object") return fullUrl;
    const search = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        search.set(key, String(value));
      }
    });
    const qs = search.toString();
    return qs ? `${fullUrl}?${qs}` : fullUrl;
  }
}

export async function apiRequest(
  path,
  { method = "GET", body, params, auth = true, headers = {} } = {}
) {
  const requestHeaders = { ...headers };

  if (body !== undefined && !(body instanceof FormData)) {
    requestHeaders["Content-Type"] = "application/json";
  }

  if (auth) {
    const token = getToken();
    if (token) {
      requestHeaders.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(buildUrl(path, params), {
    method,
    headers: requestHeaders,
    body:
      body === undefined
        ? undefined
        : body instanceof FormData
          ? body
          : JSON.stringify(body),
  });

  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json().catch(() => ({}))
    : await response.text().catch(() => "");

  if (!response.ok) {
    const message =
      (typeof payload === "object" &&
        (payload?.message || payload?.error || payload?.detail)) ||
      (typeof payload === "string" && payload) ||
      `HTTP ${response.status}`;
    const err = new Error(message);
    err.status = response.status;
    err.payload = payload;
    throw err;
  }

  return payload;
}

export const authApi = {
  login(credentials) {
    return apiRequest("/auth/login", {
      method: "POST",
      body: credentials,
      auth: false,
    });
  },
  register(payload) {
    return apiRequest("/auth/register", {
      method: "POST",
      body: payload,
      auth: false,
    });
  },
  me() {
    return apiRequest("/auth/me");
  },
};

export const servicesApi = {
  list(params) {
    return apiRequest("/services", { params, auth: false });
  },
  pending() {
    return apiRequest("/services/pending");
  },
  mine() {
    return apiRequest("/services/mine");
  },
  all() {
    return apiRequest("/services/all");
  },
  create(payload) {
    return apiRequest("/services", {
      method: "POST",
      body: payload,
    });
  },
  update(id, payload) {
    return apiRequest(`/services/${id}`, {
      method: "PUT",
      body: payload,
    });
  },
  setStatus(id, isActive) {
    return apiRequest(`/services/${id}/status`, {
      method: "PATCH",
      body: { is_active: Boolean(isActive) },
    });
  },
  moderate(id, approvalStatus, rejectionReason) {
    return apiRequest(`/services/${id}/moderate`, {
      method: "PATCH",
      body: {
        status: approvalStatus,
        ...(rejectionReason ? { rejection_reason: rejectionReason } : {}),
      },
    });
  },
};

export const configurationsApi = {
  list(params) {
    return apiRequest("/configurations", { params });
  },
  get(id) {
    return apiRequest(`/configurations/${id}`);
  },
  create(payload) {
    return apiRequest("/configurations", {
      method: "POST",
      body: payload,
    });
  },
  update(id, payload) {
    return apiRequest(`/configurations/${id}`, {
      method: "PUT",
      body: payload,
    });
  },
  remove(id) {
    return apiRequest(`/configurations/${id}`, {
      method: "DELETE",
    });
  },
  recommend(id, payload) {
    return apiRequest(`/configurations/${id}/recommend`, {
      method: "POST",
      body: payload,
    });
  },
  report(id) {
    return apiRequest(`/configurations/${id}/report`);
  },
  plan(id) {
    return apiRequest(`/configurations/${id}/plan`);
  },
};
