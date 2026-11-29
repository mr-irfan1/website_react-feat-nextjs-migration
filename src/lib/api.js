import axios from "axios";

// In Next.js, backend routes live under /api on the same origin by default,
// or can be overridden via NEXT_PUBLIC_API_URL.
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

export async function apiFetch(endpoint, options = {}) {
  const normalizedPath = endpoint.startsWith("/api")
    ? endpoint.slice(4) || "/"
    : endpoint;
  const response = await api.request({
    url: normalizedPath,
    method: options.method || "GET",
    data: options.body ? JSON.parse(options.body) : options.data,
    headers: options.headers,
  });
  return response.data;
}

export default api;
