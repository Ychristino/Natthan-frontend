import http from './http';
import type { ServiceOrder, OrderListResponse } from '@/types/order';

export const ordersApi = {
  list: (params?: {
    search?: string;
    status?: string;
    date_from?: string;
    date_to?: string;
    page?: number;
    limit?: number;
  }) => http.get<OrderListResponse>('/orders', { params }).then((r) => r.data),

  getById: (id: string) =>
    http.get<ServiceOrder>(`/orders/${id}`).then((r) => r.data),

  create: (data: unknown) =>
    http.post<ServiceOrder>('/orders', data).then((r) => r.data),

  update: (id: string, data: unknown) =>
    http.patch<ServiceOrder>(`/orders/${id}`, data).then((r) => r.data),

  delete: (id: string) =>
    http.delete(`/orders/${id}`),
};
