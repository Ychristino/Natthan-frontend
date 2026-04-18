import http from './http';
import type { LoginRequest, LoginResponse, RegisterRequest } from '@/types';
import type { UserManagement, UserListResponse } from '@/types/auth';

export const authApi = {
  login: (data: LoginRequest) =>
    http.post<LoginResponse>('/auth/login', data).then((r) => r.data),

  register: (data: RegisterRequest) =>
    http.post<LoginResponse>('/auth/register', data).then((r) => r.data),

  refresh: (refreshToken: string) =>
    http.post<LoginResponse>('/auth/refresh', { refresh_token: refreshToken }).then((r) => r.data),

  logout: (refreshToken: string) =>
    http.post('/auth/logout', { refresh_token: refreshToken }),

  listUsers: (params?: { name?: string; role?: string; active?: string; page?: number; limit?: number }) =>
    http.get<UserListResponse>('/users', { params }).then((r) => r.data),

  updateUserRole: (id: string, role: string) =>
    http.patch<UserManagement>(`/users/${id}/role`, { role }).then((r) => r.data),

  reactivateUser: (id: string) =>
    http.patch(`/users/${id}/activate`),
};
