import http from './http';
import type { LoginRequest, RegisterRequest, ApiLoginResponse, ApiUser, UserRole } from '@/types/auth';
import type { User } from '@/types/auth';

function mapApiUser(apiUser: ApiUser): User {
  const activeRole = apiUser.roles?.find((r) => r.active)?.role ?? 'visitor';
  return { ...apiUser, role: activeRole as UserRole };
}

interface ApiUserListResponse {
  data: ApiUser[];
  total: number;
  page: number;
  limit: number;
}

export const authApi = {
  login: (data: LoginRequest) =>
    http.post<ApiLoginResponse>('/auth/login', data).then((r) => ({
      access_token: r.data.access_token,
      refresh_token: r.data.refresh_token,
      user: mapApiUser(r.data.user),
    })),

  register: (data: RegisterRequest) =>
    http.post<ApiLoginResponse>('/auth/register', data).then((r) => ({
      access_token: r.data.access_token,
      refresh_token: r.data.refresh_token,
      user: mapApiUser(r.data.user),
    })),

  refresh: (refreshToken: string) =>
    http.post<ApiLoginResponse>('/auth/refresh', { refresh_token: refreshToken }).then((r) => ({
      access_token: r.data.access_token,
      refresh_token: r.data.refresh_token,
      user: mapApiUser(r.data.user),
    })),

  logout: (refreshToken: string) =>
    http.post('/auth/logout', { refresh_token: refreshToken }),

  listUsers: (params?: { name?: string; role?: string; active?: string; page?: number; limit?: number }) =>
    http.get<ApiUserListResponse>('/users', { params }).then((r) => ({
      ...r.data,
      data: r.data.data.map(mapApiUser),
    })),

  getUser: (id: string) =>
    http.get<ApiUser>(`/users/${id}`).then((r) => mapApiUser(r.data)),

  addRole: (id: string, role: string, expirationDate?: string | null) =>
    http.post<ApiUser>(`/users/${id}/roles`, { role, expiration_date: expirationDate ?? null }).then((r) => mapApiUser(r.data)),

  removeRole: (id: string, role: string) =>
    http.delete(`/users/${id}/roles/${role}`),

  deactivateUser: (id: string) =>
    http.delete(`/users/${id}`),

  reactivateUser: (id: string) =>
    http.patch(`/users/${id}/activate`),
};
