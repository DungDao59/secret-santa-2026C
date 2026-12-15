export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public details?: Record<string, string>,
  ) {
    super(message);
  }
}

// Unwraps the backend envelope: returns `data` (and `meta`) or throws ApiError.
export async function request<T>(url: string, init?: RequestInit): Promise<{ data: T; meta?: Record<string, number> }> {
  let body: any;
  try {
    const res = await fetch(url, { ...init, headers: { "Content-Type": "application/json", ...init?.headers } });
    body = await res.json();
  } catch {
    throw new ApiError("network_error", "Can't reach the tree right now. Check your connection and try again.");
  }
  if (!body.success) throw new ApiError(body.error.code, body.error.message, body.error.details);
  return { data: body.data, meta: body.meta };
}
