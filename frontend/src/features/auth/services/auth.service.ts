import { apiRequest, setAccessToken } from '../../../lib/api-client';
import type { AuthResponse, AuthUser } from '../types/auth.types';

export async function registerStudentApi(payload: {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  college: string;
  branch: string;
  graduationYear: number;
}): Promise<AuthResponse> {
  const res = await apiRequest<AuthResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  setAccessToken(res.data.accessToken);
  return res;
}

export async function loginApi(payload: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const res = await apiRequest<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  setAccessToken(res.data.accessToken);
  return res;
}

export async function refreshSessionApi(): Promise<AuthResponse> {
  const res = await apiRequest<AuthResponse>('/api/auth/refresh', {
    method: 'POST',
  });
  setAccessToken(res.data.accessToken);
  return res;
}

export async function logoutApi(): Promise<void> {
  await apiRequest('/api/auth/logout', { method: 'POST' }).catch(() => {});
  setAccessToken(null);
}

export async function updateProfileApi(
  payload: Partial<AuthUser>
): Promise<{ success: boolean; data: { user: AuthUser } }> {
  return apiRequest('/api/auth/profile', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}
