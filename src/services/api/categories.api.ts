import http from './http';
import type { Category, CategoryType } from '@/types/category';

export const categoriesApi = {
  list: (params?: { name?: string; type?: CategoryType; page?: number; limit?: number }) =>
    http
      .get<{ data: Category[] }>('/categories', { params: { page: 1, limit: 200, ...params } })
      .then((r) => r.data.data),

  create: (data: { name: string; type: CategoryType }) =>
    http.post<Category>('/categories', data).then((r) => r.data),
};
