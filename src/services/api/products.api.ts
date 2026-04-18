import http from './http';
import type {
  Product,
  CreateProductRequest,
  UpdateProductRequest,
  ProductListParams,
  PaginatedResponse,
} from '@/types';

export const productsApi = {
  list: (params: ProductListParams) =>
    http
      .get<PaginatedResponse<Product>>('/products', { params })
      .then((r) => r.data),

  getById: (id: string) =>
    http.get<Product>(`/products/${id}`).then((r) => r.data),

  create: (data: CreateProductRequest) =>
    http.post<Product>('/products', data).then((r) => r.data),

  update: (id: string, data: UpdateProductRequest) =>
    http.patch<Product>(`/products/${id}`, data).then((r) => r.data),

  delete: (id: string) => http.delete(`/products/${id}`),
};
