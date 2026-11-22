import axios from "axios";
import type {
  AxiosInstance,
  InternalAxiosRequestConfig,
  AxiosResponse,
  AxiosError,
} from "axios";

import { API_BASE_URL } from "./fileUrl";

const axiosInstance: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  withCredentials: true, // IMPORTANT for cookies
  headers: {
    "Content-Type": "application/json",
  },
});

const PUBLIC_AUTH_ENDPOINTS = [
  "/user/login",
  "/user/logout",
  "/user/refresh-token",
  "/user/register",
  "/user/verify-otp",
  "/user/resend-otp",
  "/user/forgot-password",
  "/user/reset-password",
];

const PUBLIC_PATHS = ["/login", "/verify-otp", "/forgot-password"];

let pendingRefresh: Promise<AxiosResponse> | null = null;
let redirectingToLogin = false;

function isPublicAuthEndpoint(url: string): boolean {
  return PUBLIC_AUTH_ENDPOINTS.some((endpoint) => url.includes(endpoint));
}

function isPublicPath(pathname: string): boolean {
  const normalized = pathname.replace(/\/+$/, "") || "/";
  return (
    PUBLIC_PATHS.includes(normalized) || normalized.startsWith("/reset-password")
  );
}

function refreshAccessToken(): Promise<AxiosResponse> {
  if (!pendingRefresh) {
    pendingRefresh = axiosInstance
      .post("/user/refresh-token")
      .finally(() => {
        pendingRefresh = null;
      });
  }
  return pendingRefresh;
}

function redirectToLogin(): void {
  if (redirectingToLogin || isPublicPath(window.location.pathname)) return;
  redirectingToLogin = true;
  window.location.href = "/login";
}

// ─── RESPONSE INTERCEPTOR ─────────────────────────────
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined;

    if (!originalRequest) {
      return Promise.reject(error);
    }

    const url = originalRequest.url || "";

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !isPublicAuthEndpoint(url)
    ) {
      originalRequest._retry = true;

      try {
        await refreshAccessToken();
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        redirectToLogin();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export default axiosInstance;
