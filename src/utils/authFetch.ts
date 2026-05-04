import BASE_URL from "../config/api";
import {
  getAccessToken,
  getRefreshToken,
  saveTokens,
  clearTokens
} from "./storage";
import { getSelectedOutlet } from "./outletStore"; // 🔥 ADD THIS

let isRefreshing = false;
let refreshPromise: Promise<string | null> | null = null;

export const authFetch = async (url: string, options: any = {}) => {

  let accessToken = await getAccessToken();

  const makeRequest = async (token: string | null) => {
    const selectedOutlet = getSelectedOutlet(); // 🔥 GET CURRENT OUTLET

    return fetch(url, {
      ...options,
      headers: {
        ...(options.headers || {}),

        Authorization: token ? `Bearer ${token}` : "",
        "Content-Type": "application/json",

        // 🔥 CRITICAL FIX — THIS WAS MISSING
        "X-Selected-Outlet-Id": selectedOutlet?.client_id || ""
      }
    });
  };

  let response = await makeRequest(accessToken);

  /* ================================
       HANDLE 401 (TOKEN EXPIRED)
  ================================= */
  if (response.status === 401) {

    const refreshToken = await getRefreshToken();

    if (!refreshToken) {
      await clearTokens();
      throw new Error("Session expired. Please login again.");
    }

    if (!isRefreshing) {
      isRefreshing = true;

      refreshPromise = (async () => {
        try {
          const refreshRes = await fetch(`${BASE_URL}/auth/refresh`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ refreshToken })
          });

          if (!refreshRes.ok) {
            throw new Error("Refresh failed");
          }

          const json = await refreshRes.json();
          const data = json.data;

          await saveTokens(data.accessToken, data.refreshToken);

          return data.accessToken;

        } catch (err) {
          await clearTokens();
          return null;
        } finally {
          isRefreshing = false;
        }
      })();
    }

    const newAccessToken = await refreshPromise;

    if (!newAccessToken) {
      throw new Error("Session expired. Please login again.");
    }

    /* ================================
         RETRY REQUEST
    ================================= */
    response = await makeRequest(newAccessToken);

    // 🚨 CRITICAL FIX: CHECK AGAIN
    if (response.status === 401) {
      await clearTokens();
      throw new Error("Session expired after refresh. Please login again.");
    }
  }

  return response;
};