const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
).replace(/\/$/, '');

export type User = {
  id: string;
  name: string;
  email: string;
  createdAt?: string;
};

export type Vehicle = {
  id: string;
  userId?: string;
  brand: string;
  model: string;
  year: number;
  modelYear?: number | null;
  plate?: string | null;
  renavam?: string | null;
  chassis?: string | null;
  color?: string | null;
  fuel?: string | null;
  vehicleType?: string | null;
  nickname?: string | null;
  imageUrl?: string | null;
  imageAuthorName?: string | null;
  imageAuthorProfileUrl?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type VehiclePayload = Omit<
  Vehicle,
  'id' | 'userId' | 'createdAt' | 'updatedAt'
>;

/**
 * Erros de domínio retornados pelo backend no campo `error`.
 * Ex: EMAIL_ALREADY_REGISTERED, VEHICLE_CONFLICT, etc.
 */
export interface ApiError {
  statusCode: number;
  error: string;
  message: string;
}

let currentAccessToken: string | null = null;

export function getToken() {
  return currentAccessToken;
}

export function setAccessToken(token: string) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('drivo-access-token', token);
  }
  currentAccessToken = token;
}

export function clearAccessToken() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('drivo-access-token');
  }
  currentAccessToken = null;
}

export function getUser(): User | null {
  if (typeof window === 'undefined') return null;

  try {
    const value = localStorage.getItem('drivo-user');
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

export function setUser(user: User | null) {
  if (typeof window === 'undefined') return;
  if (user) {
    localStorage.setItem('drivo-user', JSON.stringify(user));
  } else {
    localStorage.removeItem('drivo-user');
  }
}

export function logout() {
  clearAccessToken();
  setUser(null);
  // Limpa o cookie de refresh token chamando o endpoint de logout
  fetch(`${API_URL}/auth/logout`, {
    method: 'POST',
    credentials: 'include',
  }).catch(() => {});
}

async function request<T>(
  path: string,
  init: RequestInit = {},
  auth = true
): Promise<T> {
  const headers = new Headers(init.headers);

  if (!(init.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  if (auth) {
    const token = getToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  // Cookies são enviados automaticamente com credentials: 'include'
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers,
    credentials: 'include',
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const errorCode = payload?.error;
    const message = Array.isArray(payload?.message)
      ? payload.message.join(' ')
      : payload?.message;

    if (response.status === 401) {
      logout();
    }

    const error = new Error(message || `Erro na API (${response.status}).`) as Error & { errorCode?: string; statusCode?: number };
    if (errorCode) {
      error.errorCode = errorCode;
    }
    error.statusCode = payload?.statusCode ?? response.status;
    throw error;
  }

  return payload as T;
}

export async function login(
  email: string,
  password: string
) {
  const result = await request<{
    user: User;
    accessToken: string;
  }>(
    '/auth/login',
    {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    },
    false
  );

  // Access token em memória/localStorage; refresh token em cookie HttpOnly
  setAccessToken(result.accessToken);
  setUser(result.user);

  return result;
}

export async function register(
  name: string,
  email: string,
  password: string
) {
  const result = await request<{
    user: User;
    accessToken: string;
  }>(
    '/auth/register',
    {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    },
    false
  );

  setAccessToken(result.accessToken);
  setUser(result.user);

  return result;
}

/**
 * Rotaciona os tokens usando o refresh token do cookie HttpOnly.
 * O backend emite novo access token e novo refresh token.
 */
export async function refreshSession(): Promise<{
  user: User;
  accessToken: string;
}> {
  const result = await request<{
    user: User;
    accessToken: string;
  }>(
    '/auth/refresh',
    {
      method: 'POST',
    },
    false
  );

  setAccessToken(result.accessToken);
  setUser(result.user);

  return result;
}

export async function currentUser() {
  return request<{ id: string; email: string }>(
    '/auth/me'
  );
}

export async function changePassword(
  currentPassword: string,
  newPassword: string,
): Promise<{ message: string }> {
  return request<{ message: string }>(
    '/auth/change-password',
    {
      method: 'PATCH',
      body: JSON.stringify({
        currentPassword,
        newPassword,
      }),
    },
  );
}

export const vehiclesApi = {
  list: () => request<Vehicle[]>('/vehicles'),

  get: (id: string) =>
    request<Vehicle>(
      `/vehicles/${encodeURIComponent(id)}`
    ),

  create: (data: VehiclePayload) =>
    request<Vehicle>('/vehicles', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (
    id: string,
    data: Partial<VehiclePayload>
  ) =>
    request<Vehicle>(
      `/vehicles/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(data),
      }
    ),

  remove: (id: string) =>
    request<{ message: string }>(
      `/vehicles/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
      }
    ),
};

export async function extractCrlv(file: File) {
  const body = new FormData();
  body.append('file', file);

  return request<Omit<VehiclePayload, 'nickname'>>(
    '/crlv/extract',
    {
      method: 'POST',
      body,
    }
  );
}