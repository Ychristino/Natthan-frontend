import http from './http';
import type {
  Product,
  CreateProductRequest,
  UpdateProductRequest,
  ProductListParams,
} from '@/types';
import type { PaginatedResponse } from '@/types';

export const productsApi = {
  list: (params: ProductListParams, signal?: AbortSignal) =>
    http.get<PaginatedResponse<Product>>('/products', { params, signal }).then((r) => r.data),

  getById: (id: string) =>
    http.get<Product>(`/products/${id}`).then((r) => r.data),

  create: (data: CreateProductRequest) =>
    http.post<Product>('/products', data).then((r) => r.data),

  update: (id: string, data: UpdateProductRequest) =>
    http.patch<Product>(`/products/${id}`, data).then((r) => r.data),

  delete: (id: string) =>
    http.delete(`/products/${id}`),
};
