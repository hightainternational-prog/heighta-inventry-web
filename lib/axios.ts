import type { AxiosError } from "axios";
import axios from "axios";
import { toast } from "sonner";

import {
  getSession,
  removeSession,
  updateAccessTokenInSession,
} from "@/lib/authentication";
import type { CommonResponseDataType } from "@/types/common";

let isRefreshing = false;
let failedQueue: { resolve: (value: string) => void; reject: (reason?: any) => void }[] = [];

const processQueue = (error: AxiosError | null, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token!);
    }
  });
  failedQueue = [];
};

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
  const session = await getSession();

  if (session?.tokens.accessToken) {
    config.headers.Authorization = `Bearer ${session.tokens.accessToken}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<CommonResponseDataType>) => {
    const originalRequest = error.config as typeof error.config & { _retry?: boolean };

    const isAuthEndpoint = originalRequest?.url
      ? originalRequest.url.includes("/auth/login") ||
        originalRequest.url.includes("/auth/register") ||
        originalRequest.url.includes("/auth/refresh-token") ||
        originalRequest.url.includes("/forgot-password") ||
        originalRequest.url.includes("/reset-password")
      : false;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthEndpoint
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers!["Authorization"] = "Bearer " + token;

          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const session = await getSession();

        if (!session?.tokens.refreshToken) throw new Error("No refresh token available.");

        const { data } = await axios.post<
          CommonResponseDataType<{ idToken: string; refreshToken: string; expiresIn: string }>
        >(`${api.defaults.baseURL}/api/v1/auth/refresh-token`, {
          refreshToken: session.tokens.refreshToken,
        });

        const newAccessToken = data.data.idToken;

        await updateAccessTokenInSession(newAccessToken);
        api.defaults.headers.common["Authorization"] = "Bearer " + newAccessToken;
        processQueue(null, newAccessToken);
        originalRequest.headers!["Authorization"] = "Bearer " + newAccessToken;

        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError as AxiosError, null);
        await removeSession();

        if (typeof window !== "undefined") window.location.href = "/sign-in";

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    if (typeof window !== "undefined") {
      if (error.response && !isAuthEndpoint) {
        toast.error(error.response.data?.message || "An error occurred.");
      } else if (!error.response && !isAuthEndpoint) {
        toast.error(error.message);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
