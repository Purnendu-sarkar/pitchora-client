const API_BASE_PATH = "/api/v1";

export class ApiError extends Error {
  public readonly status: number;
  public readonly errors?: unknown;

  constructor(status: number, message: string, errors?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
}

function buildUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_PATH}${normalizedPath}`;
}

async function parseJsonSafely(response: Response): Promise<unknown> {
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    return null;
  }

  try {
    return await response.json();
  } catch {
    return null;
  }
}

async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { body, headers, ...rest } = options;
  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;

  const mergedHeaders = new Headers(headers);
  if (body !== undefined && !isFormData && !mergedHeaders.has("Content-Type")) {
    mergedHeaders.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path), {
      ...rest,
      credentials: "include",
      headers: mergedHeaders,
      body:
        body === undefined
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, "Unable to reach the server. Please check your connection.");
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const payload = await parseJsonSafely(response);

  if (!response.ok) {
    const errorPayload = payload as {
      message?: string;
      errors?: unknown;
    } | null;

    const message =
      errorPayload?.message ||
      (response.status >= 500
        ? "Server is unavailable or returned an unexpected error."
        : `Request failed with status ${response.status}`);

    throw new ApiError(response.status, message, errorPayload?.errors);
  }

  return payload as T;
}

export const apiClient = {
  get: <T>(path: string, init?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...init, method: "GET" }),
  post: <T>(
    path: string,
    body?: unknown,
    init?: Omit<RequestOptions, "method" | "body">,
  ) => request<T>(path, { ...init, method: "POST", body }),
  put: <T>(
    path: string,
    body?: unknown,
    init?: Omit<RequestOptions, "method" | "body">,
  ) => request<T>(path, { ...init, method: "PUT", body }),
  patch: <T>(
    path: string,
    body?: unknown,
    init?: Omit<RequestOptions, "method" | "body">,
  ) => request<T>(path, { ...init, method: "PATCH", body }),
  delete: <T>(path: string, init?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...init, method: "DELETE" }),
};
