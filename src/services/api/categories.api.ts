import http from './http';
import type { Category } from '@/types/category';

export const categoriesApi = {
  list: (params?: { name?: string; page?: number; limit?: number }) =>
    http
      .get<{ data: Category[] }>('/categories', { params: { page: 1, limit: 200, ...params } })
      .then((r) => r.data.data),

  create: (data: { name: string }) =>
    http.post<Category>('/categories', data).then((r) => r.data),
};
