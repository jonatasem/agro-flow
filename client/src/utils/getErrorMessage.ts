import axios from "axios";

interface ApiErrorPayload {
  error?: string;
  message?: string;
}

// Extracts a readable error message from Axios responses or native Error instances
export function getErrorMessage(error: unknown, defaultMessage: string): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiErrorPayload | string | undefined;

    if (typeof data === "string" && data.trim()) {
      return data;
    }

    if (data && typeof data === "object") {
      return data.error || data.message || defaultMessage;
    }

    return defaultMessage;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return defaultMessage;
}