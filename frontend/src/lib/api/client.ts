import type { ApiErrorBody, FieldError, TimeSlot } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

/** Error with a stable `code` the UI translates via the Errors namespace. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fieldErrors: FieldError[];
  readonly suggestions: TimeSlot[];

  constructor(status: number, body: ApiErrorBody) {
    super(body.message ?? body.code ?? "Request failed");
    this.name = "ApiError";
    this.status = status;
    this.code = body.code ?? "UNKNOWN";
    this.fieldErrors = body.errors ?? [];
    this.suggestions = body.suggestions ?? [];
  }
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}

type QueryValue = string | number | boolean | string[] | undefined | null;

export interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, QueryValue>;
  /** Lets callers cancel stale requests (e.g. when filters change) */
  signal?: AbortSignal;
}

function buildUrl(path: string, query?: Record<string, QueryValue>): string {
  const url = new URL(path, API_URL);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value === undefined || value === null || value === "") continue;
    url.searchParams.set(key, Array.isArray(value) ? value.join(",") : String(value));
  }
  return url.toString();
}

// One refresh for all requests that hit an expired token at the same time:
// the backend rotates refresh tokens, so parallel refreshes would fail.
let refreshInFlight: Promise<boolean> | null = null;

function refreshSession(): Promise<boolean> {
  refreshInFlight ??= fetch(buildUrl("/auth/refresh"), { method: "POST", credentials: "include" })
    .then((res) => res.ok)
    .catch(() => false)
    .finally(() => {
      refreshInFlight = null;
    });
  return refreshInFlight;
}

async function send(path: string, options: RequestOptions): Promise<Response> {
  try {
    return await fetch(buildUrl(path, options.query), {
      method: options.method ?? "GET",
      // Sends and receives the HttpOnly auth cookies
      credentials: "include",
      headers: options.body === undefined ? undefined : { "Content-Type": "application/json" },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: options.signal,
    });
  } catch (error) {
    if (isAbortError(error)) throw error;
    throw new ApiError(0, { code: "NETWORK_ERROR" });
  }
}

async function readBody(res: Response): Promise<ApiErrorBody | null> {
  if (res.status === 204) return null;
  return res.json().catch(() => null);
}

/**
 * fetch wrapper for the backend API.
 * On ACCESS_TOKEN_EXPIRED it refreshes the session once and repeats the request.
 */
export async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
  let res = await send(path, options);
  let body = await readBody(res);

  if (res.status === 401 && body?.code === "ACCESS_TOKEN_EXPIRED" && (await refreshSession())) {
    res = await send(path, options);
    body = await readBody(res);
  }

  if (!res.ok) throw new ApiError(res.status, body ?? {});
  return body as T;
}
