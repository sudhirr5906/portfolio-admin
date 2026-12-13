import type { ApiResponse } from "@/types/admin";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

export class AdminApiError extends Error {
  status: number;
  errors?: Array<{ field: string; message: string }>;

  constructor(
    status: number,
    message: string,
    errors?: Array<{ field: string; message: string }>
  ) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

let refreshPromise: Promise<boolean> | null = null;

async function attemptSessionRefresh(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE_URL}/admin/auth/refresh`, {
      method: "POST",
      credentials: "include",
    })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export async function adminRequest<T>(
  endpoint: string,
  options: RequestInit & { skipAuthRefresh?: boolean } = {}
): Promise<ApiResponse<T>> {
  const { skipAuthRefresh, headers, body, ...rest } = options;
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...rest,
    body,
    credentials: "include",
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...headers,
    },
  });

  if (
    response.status === 401 &&
    !skipAuthRefresh &&
    !endpoint.includes("/admin/auth/login") &&
    !endpoint.includes("/admin/auth/refresh")
  ) {
    const refreshed = await attemptSessionRefresh();
    if (refreshed) {
      return adminRequest<T>(endpoint, { ...options, skipAuthRefresh: true });
    }
  }

  let payload: ApiResponse<T> | null = null;
  try {
    payload = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new AdminApiError(response.status, "Invalid server response");
  }

  if (!response.ok || !payload.success) {
    const errData = payload.data as
      | { errors?: Array<{ field: string; message: string }> }
      | null
      | undefined;
    throw new AdminApiError(
      response.status,
      payload.message || "Request failed",
      errData?.errors
    );
  }

  return payload;
}
