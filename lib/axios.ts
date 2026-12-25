import type { AxiosError } from "axios";
import axios from "axios";
import { toast } from "sonner";

import { getSession, removeSession } from "@/lib/authentication";
import type { ApiError } from "@/types/common";

function formatErrorMessage(raw: unknown, fallback: string): string {
  if (Array.isArray(raw)) {
    return raw.join(", ");
  }

  if (typeof raw === "string" && raw.trim()) {
    return raw;
  }

  return fallback;
}

const api = axios.create({
  baseURL:
    process.env.NEXT_PUBLIC_API_URL ||
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    process.env.BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

api.interceptors.request.use(async (config) => {
  const isLoginRequest = config.url?.includes("/auth/login");

  if (!isLoginRequest) {
    const session = await getSession();

    if (session?.tokens.accessToken) {
      config.headers.Authorization = `Bearer ${session.tokens.accessToken}`;
    }
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<{ message?: string | string[] }>) => {
    const originalRequest = error.config;
    const status = error.response?.status ?? 0;
    const isLoginEndpoint = originalRequest?.url?.includes("/auth/login") ?? false;

    const message = formatErrorMessage(
      error.response?.data?.message,
      error.message || "An unexpected error occurred."
    );

    if (status === 401 && !isLoginEndpoint) {
      await removeSession();

      if (typeof window !== "undefined") {
        window.location.href = "/sign-in";
      }

      const apiErr: ApiError = { status, message };

      return Promise.reject(apiErr);
    }

    if (typeof window !== "undefined" && !isLoginEndpoint) {
      // 403 and other errors show backend message without logging out
      toast.error(message);
    }

    const apiErr: ApiError = { status, message };

    return Promise.reject(apiErr);
  }
);

export default api;
