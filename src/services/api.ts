import axios, {
  AxiosError,
  AxiosHeaders,
  InternalAxiosRequestConfig,
} from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import BASE_URL from "../config/api";
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  saveTokens,
} from "../utils/storage";
import { getSelectedOutlet } from "../utils/outletStore";

type RetryableRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
  _networkRetry?: boolean;
  _requestId?: string;
};

let requestSequence = 0;

const getRequestId = () => {
  requestSequence += 1;
  return `req_${requestSequence}`;
};

const sleep = (ms: number) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

const isNetworkError = (error: AxiosError) =>
  !error.response &&
  (error.code === "ERR_NETWORK" || error.message === "Network Error");

const api = axios.create({
  baseURL: BASE_URL,
    headers: {
    "Content-Type": "application/json",
  },
});

export const setApiToken = (token: string | null) => {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
    console.log("[STATE_UPDATE] API token attached");
    return;
  }

  delete api.defaults.headers.common.Authorization;
  console.log("[STATE_UPDATE] API token cleared");
};

export const clearApiToken = () => {
  setApiToken(null);
};

api.interceptors.request.use(
  async (config) => {
    const requestConfig = config as RetryableRequestConfig;

    if (!requestConfig._requestId) {
      requestConfig._requestId = getRequestId();
    }

    if (!requestConfig.headers?.Authorization) {
      const token = await getAccessToken();

      if (token) {
        const headers = AxiosHeaders.from(requestConfig.headers);
        headers.set("Authorization", `Bearer ${token}`);
        requestConfig.headers = headers;
      }
    }

const selectedOutlet = getSelectedOutlet();

if (selectedOutlet?.client_id) {
  const headers = AxiosHeaders.from(requestConfig.headers);
  headers.set("X-Selected-Outlet-Id", selectedOutlet.client_id);
  requestConfig.headers = headers;
}

console.log("[API_CALL] request:start", {
  id: requestConfig._requestId,
  method: requestConfig.method?.toUpperCase(),
  url: requestConfig.url,
  hasAuth: Boolean(requestConfig.headers?.Authorization),
});

// Detect if request is FormData
const isFormData = requestConfig.data instanceof FormData;

// Normalize headers safely
const headers = AxiosHeaders.from(requestConfig.headers);

// Handle content type correctly
if (isFormData) {

  headers.delete("Content-Type");
} else {
  headers.set("Content-Type", "application/json");
}

requestConfig.headers = headers;


return requestConfig;
  },
  (error) => {
    console.log("[API_CALL] request:error", {
      message: error?.message || "Unknown request interceptor error",
    });
    return Promise.reject(error);
  }
);

let refreshPromise: Promise<string> | null = null;

api.interceptors.response.use(
  (response) => {
    const requestConfig = response.config as RetryableRequestConfig;
    console.log("[API_CALL] request:success", {
      id: requestConfig._requestId,
      method: requestConfig.method?.toUpperCase(),
      url: requestConfig.url,
      status: response.status,
    });
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const status = error.response?.status;
    const url = originalRequest?.url || "";
    const requestId = originalRequest?._requestId || "unknown";

    console.log("[API_CALL] request:failure", {
      id: requestId,
      method: originalRequest?.method?.toUpperCase(),
      url,
      baseURL: originalRequest?.baseURL,
      status: status ?? null,
      message: error.message,
      retrying: Boolean(originalRequest?._retry),
      networkRetrying: Boolean(originalRequest?._networkRetry),
    });

    if (originalRequest && isNetworkError(error) && !originalRequest._networkRetry) {
      originalRequest._networkRetry = true;

      console.log("[API_CALL] request:network_retry", {
        id: requestId,
        url,
        baseURL: originalRequest.baseURL,
      });

      await sleep(1000);
      return api(originalRequest);
    }

    if (!originalRequest || status !== 401) {
      return Promise.reject(error);
    }

    if (originalRequest._retry) {
      console.log("[RE_RENDER_TRIGGER] auth retry blocked", {
        id: requestId,
        url,
        cause: "already_retried",
      });
      return Promise.reject(error);
    }

    if (url.includes("/auth")) {
      console.log("[RE_RENDER_TRIGGER] auth retry skipped", {
        id: requestId,
        url,
        cause: "auth_endpoint",
      });
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = (async () => {
          console.log("[API_CALL] auth:refresh:start");

          const refreshToken = await getRefreshToken();

          if (!refreshToken) {
            throw new Error("NO_REFRESH_TOKEN");
          }

          const refreshResponse = await axios.post(`${BASE_URL}/auth/refresh`, {
            refreshToken,
          });

          const newAccessToken = refreshResponse.data?.data?.accessToken;
          const newRefreshToken = refreshResponse.data?.data?.refreshToken;

          if (!newAccessToken || !newRefreshToken) {
            throw new Error("INVALID_REFRESH");
          }

          await saveTokens(newAccessToken, newRefreshToken);
          setApiToken(newAccessToken);

          console.log("[API_CALL] auth:refresh:success");
          return newAccessToken;
        })().finally(() => {
          refreshPromise = null;
        });
      } else {
        console.log("[API_CALL] auth:refresh:join_existing");
      }

      const token = await refreshPromise;
      const headers = AxiosHeaders.from(originalRequest.headers);
      headers.set("Authorization", `Bearer ${token}`);
      originalRequest.headers = headers;

      console.log("[API_CALL] request:retry", {
        id: requestId,
        url,
      });

      return api(originalRequest);
    } catch (refreshError: any) {
      console.log("[API_CALL] auth:refresh:failure", {
        message: refreshError?.message || "Unknown refresh failure",
      });

      await clearTokens();
      clearApiToken();

      return Promise.reject(refreshError);
    }
  }
);

export default api;