import axios, { AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from "axios";
import type { ApiError } from "./types";

/**
 * Backend error codes that indicate no meaningful HTTP error body
 * was returned (e.g. network failure or timeout).
 */
const NETWORK_ERROR_CODES = ["ERR_NETWORK", "ECONNABORTED", "ERR_BAD_RESPONSE"];

/**
 * Normalized error thrown by the API layer.
 * Every failure surfaces as this shape so UI code never needs
 * to reach into raw Axios internals.
 */
export class ApiRequestError extends Error {
  /** Machine-readable error code (lowercase), or a fallback when unknown. */
  readonly code: string;
  /** HTTP status code, or 0 when the request never reached the server. */
  readonly status: number;
  /** True when there was no/ incomplete HTTP response (offline, timeout, DNS). */
  readonly isNetworkError: boolean;
  /** The raw normalized backend body, when one was returned. */
  readonly details?: ApiError;

  constructor(message: string, options: { code?: string; status?: number; isNetworkError?: boolean; details?: ApiError } = {}) {
    super(message);
    this.name = "ApiRequestError";
    this.code = options.code ?? "unknown_error";
    this.status = options.status ?? 0;
    this.isNetworkError = options.isNetworkError ?? false;
    this.details = options.details;
  }
}

/** Narrow an unknown thrown value to an ApiRequestError. */
export function isApiError(error: unknown): error is ApiRequestError {
  return error instanceof ApiRequestError;
}

/** Narrow to the remote server error shape when the interceptor attached it. */
function isBackendErrorBody(value: unknown): value is ApiError {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return typeof candidate.code === "string" && typeof candidate.message === "string";
}

/**
 * Build the user-facing message from an Axios error.
 * Prefers the backend `message`; falls back to a network-friendly message.
 */
function describeError(error: AxiosError<unknown>): {
  message: string;
  body?: ApiError;
} {
  const responseData = error.response?.data;

  if (isBackendErrorBody(responseData)) {
    return { message: responseData.message, body: responseData };
  }

  if (NETWORK_ERROR_CODES.includes(error.code ?? "")) {
    return { message: "Cannot reach server. Check your connection and try again." };
  }

  if (error.response) {
    // Server responded but body wasn't a valid ApiError.
    return { message: `Request failed with status ${error.response.status}.` };
  }

  return { message: "An unexpected error occurred." };
}

export const apiClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "",
  timeout: 60_000, // ingestion can be slow
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Request interceptor: attach future headers (e.g. auth) here.
 */
apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  // Future auth tokens would be attached here, e.g.:
  // config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/**
 * Response interceptor: normalize failures into ApiRequestError.
 * Leaves successful responses untouched so callers receive plain data.
 */
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<unknown>) => {
    const { message, body } = describeError(error);

    throw new ApiRequestError(message, {
      code: body?.code ?? error.code ?? "http_error",
      status: error.response?.status ?? 0,
      isNetworkError: error.response === undefined,
      details: body,
    });
  }
);
