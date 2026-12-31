export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  expiresInSeconds: number;
  user: AuthUser;
}

export interface MessageResponse {
  message: string;
  resetToken?: string | null;
}

const apiBaseUrl = (process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:8082').replace(/\/+$/, '');

async function parseError(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { message?: string; error?: string };
    if (typeof data.message === 'string' && data.message.trim().length > 0) {
      return data.message;
    }
    if (typeof data.error === 'string' && data.error.trim().length > 0) {
      return data.error;
    }
  } catch {
    // Ignore non-JSON bodies
  }
  return `Request failed with HTTP ${response.status}.`;
}

async function request<T>(path: string, options: RequestInit): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return (await response.json()) as T;
}

export function signupApi(fullName: string, email: string, password: string): Promise<AuthResponse> {
  return request<AuthResponse>('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ fullName, email, password }),
  });
}

export function loginApi(email: string, password: string): Promise<AuthResponse> {
  return request<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function logoutApi(token: string | null): Promise<MessageResponse> {
  return request<MessageResponse>('/api/auth/logout', {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
}

export function forgotPasswordApi(email: string): Promise<MessageResponse> {
  return request<MessageResponse>('/api/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export function resetPasswordApi(token: string, newPassword: string): Promise<MessageResponse> {
  return request<MessageResponse>('/api/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ token, newPassword }),
  });
}

export function fetchMeApi(token: string): Promise<AuthUser> {
  return request<AuthUser>('/api/auth/me', {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function updateProfileApi(
  userId: string,
  payload: { fullName: string; role: string; isActive: boolean },
  token: string | null,
): Promise<AuthUser> {
  return request<AuthUser>(`/api/users/${encodeURIComponent(userId)}`, {
    method: 'PUT',
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    body: JSON.stringify(payload),
  });
}

export function changePasswordApi(
  currentPassword: string,
  newPassword: string,
  token: string | null,
): Promise<MessageResponse> {
  return request<MessageResponse>('/api/auth/change-password', {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

export async function deleteAccountApi(userId: string, token: string | null): Promise<void> {
  const response = await fetch(`${apiBaseUrl}/api/users/${encodeURIComponent(userId)}`, {
    method: 'DELETE',
    headers: {
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
}
