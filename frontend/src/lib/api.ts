import { env } from "./env";
import { useSession } from "@/features/auth/session-store";
import type { User } from "./types";

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

type RequestOptions = {
  method?: Method;
  body?: unknown;
  query?: Record<string, string | number | boolean | null | undefined>;
  signal?: AbortSignal;
  /** Skip the bearer token and the refresh-and-retry (for auth endpoints). */
  anonymous?: boolean;
};

export type FieldIssue = { path: string; message: string };

/** An error answered by the API, with its status and any field issues. */
export class ApiError extends Error {
  readonly status: number;
  readonly issues: FieldIssue[];

  constructor(status: number, message: string, issues: FieldIssue[] = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.issues = issues;
  }

  get isNetwork() {
    return this.status === 0;
  }
}

const buildUrl = (path: string, query?: RequestOptions["query"]) => {
  const url = new URL(`/api${path}`, env.apiUrl);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }
  return url;
};

const send = async (path: string, options: RequestOptions, token: string | null) => {
  const headers: HeadersInit = { Accept: "application/json" };
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  try {
    return await fetch(buildUrl(path, options.query), {
      method: options.method ?? "GET",
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      credentials: "include",
      cache: "no-store",
      signal: options.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError(0, "Can't reach HabitFlow. Check your connection and try again.");
  }
};

const toError = async (response: Response) => {
  const data = await response.json().catch(() => null);
  const message: string =
    data?.error?.message ?? (response.status >= 500 ? "Something went wrong on our side" : "Request failed");
  return new ApiError(response.status, message, data?.error?.details?.issues ?? []);
};

/** One refresh at a time, shared by every request that hit a 401 together. */
let refreshing: Promise<string | null> | null = null;

export const refreshSession = () => {
  refreshing ??= (async () => {
    try {
      const response = await send("/auth/refresh", { method: "POST" }, null);
      if (!response.ok) {
        useSession.getState().clear();
        return null;
      }
      const data = (await response.json()) as { token: string; user: User };
      useSession.getState().setSession(data);
      return data.token;
    } catch {
      useSession.getState().clear();
      return null;
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
};

/**
 * Call the API. A 401 on an authenticated call triggers one silent refresh
 * and a retry; if that fails the session is cleared and the error thrown.
 */
export const api = async <T>(path: string, options: RequestOptions = {}): Promise<T> => {
  const token = options.anonymous ? null : useSession.getState().token;
  let response = await send(path, options, token);

  if (response.status === 401 && !options.anonymous) {
    const fresh = await refreshSession();
    if (fresh) response = await send(path, options, fresh);
  }

  if (!response.ok) throw await toError(response);
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
};

/** Download a file from the API (e.g. a CSV export) with the user's token. */
export const downloadFile = async (path: string, fallbackName: string) => {
  const call = (token: string | null) =>
    fetch(buildUrl(path), {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      credentials: "include",
    });
  let response = await call(useSession.getState().token);
  if (response.status === 401) response = await call(await refreshSession());
  if (!response.ok) throw await toError(response);

  const disposition = response.headers.get("Content-Disposition") ?? "";
  const name = /filename="([^"]+)"/.exec(disposition)?.[1] ?? fallbackName;
  const url = URL.createObjectURL(await response.blob());
  const link = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

/** A readable message for any error thrown by a query or mutation. */
export const errorMessage = (error: unknown, fallback = "Something went wrong") =>
  error instanceof Error && error.message ? error.message : fallback;
