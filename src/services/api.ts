/**
 * Central API client for the BizFlow Express backend.
 *
 * Every request in the app goes through here, so switching from the mock layer
 * to the real API only means pointing VITE_API_BASE_URL at the server and
 * setting VITE_USE_MOCK_API=false. The JWT access token is attached
 * automatically once AuthContext registers a token getter.
 */

const RAW_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5000/api/v1";

export const API_BASE_URL = RAW_BASE_URL.replace(/\/+$/, "");

/** The prototype runs on mock data until VITE_USE_MOCK_API is set to "false". */
export const USE_MOCK_API = (import.meta.env.VITE_USE_MOCK_API ?? "true") !== "false";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status = 500) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type TokenGetter = () => string | null;
let tokenResolver: TokenGetter = () => null;

export function setAuthTokenGetter(getter: TokenGetter) {
  tokenGetter = getter;
}

let tokenGetter: TokenGetter = tokenResolver;

type QueryValue = string | number | boolean | undefined | null;

export interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, QueryValue>;
  signal?: AbortSignal;
}

function buildUrl(path: string, query?: Record<string, QueryValue>) {
  const url = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
  if (!query) return url;
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    params.append(key, String(value));
  });
  const search = params.toString();
  return search ? `${url}?${search}` : url;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, query, signal } = options;
  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const token = tokenGetter();
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if ((error as Error).name === "AbortError") throw error;
    throw new ApiError("Unable to reach the server. Check your connection and try again.", 0);
  }

  if (response.status === 401) {
    window.dispatchEvent(new CustomEvent("bizflow:unauthorized"));
  }

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const payload = (await response.json()) as { message?: string; error?: string };
      message = payload.message || payload.error || message;
    } catch {
      /* the response had no JSON body */
    }
    throw new ApiError(message, response.status);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export const api = {
  get: <T>(path: string, query?: Record<string, QueryValue>) => request<T>(path, { query }),
  post: <T>(path: string, body?: unknown) => request<T>(path, { method: "POST", body }),
  put: <T>(path: string, body?: unknown) => request<T>(path, { method: "PUT", body }),
  patch: <T>(path: string, body?: unknown) => request<T>(path, { method: "PATCH", body }),
  delete: <T>(path: string) => request<T>(path, { method: "DELETE" }),
};

/** Simulated network latency so loading states are exercised in the prototype. */
export function mockLatency(ms = 320) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}
