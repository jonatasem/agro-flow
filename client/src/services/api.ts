import axios from "axios";

export const TOKEN_KEY = "@agroflow:token";
export const USER_KEY = "@agroflow:user";

const baseURL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3333";

// Shared Axios instance configured with AgroFlow API base URL
export const api = axios.create({
  baseURL,
});

let isRedirectingToLogin = false;

// Removes persisted auth credentials from browser storage
export function clearSessionStorage(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

// Attaches the stored JWT Bearer token to outgoing requests
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Clears session and redirects to /login on unauthorized non-auth responses
api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      const url = error.config?.url ?? "";
      const isAuthRoute = url.includes("/login") || url.includes("/auth/");

      if (status === 401 && typeof window !== "undefined" && !isAuthRoute) {
        clearSessionStorage();

        if (
          !window.location.pathname.startsWith("/login") &&
          !isRedirectingToLogin
        ) {
          isRedirectingToLogin = true;
          window.location.replace("/login");
          setTimeout(() => {
            isRedirectingToLogin = false;
          }, 500);
        }
      }
    }

    return Promise.reject(error);
  },
);