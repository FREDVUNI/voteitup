const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

const TOKEN_KEY = "voteitup_token";
// A boolean presence flag only (never the JWT itself) so the public marketing
// site, running on a different port/origin, can tell a signed-in visitor
// apart from a signed-out one and swap "Login"/"Get Started" for a dashboard
// link. Cookies are scoped by hostname only (not port), so this is readable
// from both localhost:3000 and localhost:3001 in dev, and from both
// subdomains in production as long as they share a parent domain.
const SESSION_FLAG = "voteitup_session";

function setSessionFlag(active: boolean, remember: boolean) {
  if (typeof document === "undefined") return;
  if (active) {
    const maxAge = remember ? `; max-age=${60 * 60 * 24 * 7}` : "";
    document.cookie = `${SESSION_FLAG}=1; path=/; samesite=lax${maxAge}`;
  } else {
    document.cookie = `${SESSION_FLAG}=; path=/; samesite=lax; max-age=0`;
  }
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem(TOKEN_KEY) ?? localStorage.getItem(TOKEN_KEY);
}

// Which storage the current token actually lives in — i.e. was this a
// "remember me" login (localStorage) or not (sessionStorage).
export function isRememberedToken(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(TOKEN_KEY) !== null;
}

export function setToken(token: string | null, remember = true) {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  if (token) {
    (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token);
  }
  setSessionFlag(Boolean(token), remember);
}

export function getSessionItem(key: string): string | null {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem(key) ?? localStorage.getItem(key);
}

export function setSessionItem(key: string, value: string, remember = true) {
  if (typeof window === "undefined") return;
  localStorage.removeItem(key);
  sessionStorage.removeItem(key);
  (remember ? localStorage : sessionStorage).setItem(key, value);
}

export function clearSessionItem(key: string) {
  if (typeof window === "undefined") return;
  localStorage.removeItem(key);
  sessionStorage.removeItem(key);
}

// Deliberate floor on every request so loading states are visible instead of
// flashing by in a few milliseconds on a local backend.
const MIN_REQUEST_MS = 600;

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getToken();
  const startedAt = Date.now();

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const elapsed = Date.now() - startedAt;
  if (elapsed < MIN_REQUEST_MS) {
    await new Promise((resolve) => setTimeout(resolve, MIN_REQUEST_MS - elapsed));
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const message = Array.isArray(data?.message)
      ? data.message.join(", ")
      : data?.message ?? `Request failed with status ${res.status}`;
    throw new ApiError(message, res.status);
  }

  return data as T;
}

// For endpoints that accept a file upload (multipart/form-data) rather than
// JSON. Left out of apiFetch above since that wrapper always sends
// Content-Type: application/json — the browser needs to set its own
// multipart boundary here instead.
export async function apiUpload<T>(path: string, file: File): Promise<T> {
  const token = getToken();
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const message = Array.isArray(data?.message)
      ? data.message.join(", ")
      : data?.message ?? `Upload failed with status ${res.status}`;
    throw new ApiError(message, res.status);
  }

  return data as T;
}
