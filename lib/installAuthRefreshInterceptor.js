import axios from "axios";

let interceptorId = null;
let refreshPromise = null;

const isRefreshRequest = (url = "") =>
  String(url).includes("/auth/runner/token/refresh");

const isLoginRequest = (url = "") => {
  const normalizedUrl = String(url).replace(/\/$/, "");
  return normalizedUrl.endsWith("/auth/runner/token");
};

export const installAuthRefreshInterceptor = ({
  refreshSession,
  getAccessToken,
  hasRefreshToken,
}) => {
  if (typeof window === "undefined" || interceptorId !== null) return;

  interceptorId = axios.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error?.config;
      const status = error?.response?.status;
      const requestUrl = originalRequest?.url || "";

      if (
        status !== 401 ||
        !originalRequest ||
        originalRequest._authRetry ||
        isRefreshRequest(requestUrl) ||
        isLoginRequest(requestUrl)
      ) {
        return Promise.reject(error);
      }

      if (!hasRefreshToken()) {
        return Promise.reject(error);
      }

      originalRequest._authRetry = true;

      if (!refreshPromise) {
        refreshPromise = Promise.resolve(refreshSession()).finally(() => {
          refreshPromise = null;
        });
      }

      try {
        await refreshPromise;
        const accessToken = getAccessToken();

        if (!accessToken) {
          return Promise.reject(error);
        }

        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return axios.request(originalRequest);
      } catch (refreshError) {
        return Promise.reject(refreshError);
      }
    },
  );
};
