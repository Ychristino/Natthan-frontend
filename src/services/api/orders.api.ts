import http from './http';
import type {
  ServiceOrderDetail,
  OrderListResponse,
  CreateOrderRequest,
  UpdateOrderRequest,
} from '@/types/order';

export const ordersApi = {
  list: (params?: {
    search?: string;
    status?: string;
    date_from?: string;
    date_to?: string;
    page?: number;
    limit?: number;
  }) => http.get<OrderListResponse>('/serviceOrders', { params }).then((r) => r.data),

  getById: (id: string) =>
    http.get<ServiceOrderDetail>(`/serviceOrders/${id}`).then((r) => r.data),

  create: (data: CreateOrderRequest) =>
    http.post<ServiceOrderDetail>('/serviceOrders', data).then((r) => r.data),

  update: (id: string, data: UpdateOrderRequest) =>
    http.patch<ServiceOrderDetail>(`/serviceOrders/${id}`, data).then((r) => r.data),

  delete: (id: string) =>
    http.delete(`/serviceOrders/${id}`),

  addProduct: (orderId: string, data: { product_id: string; quantity: number; unit_price: number }) =>
    http.post(`/serviceOrders/${orderId}/products`, data).then((r) => r.data),

  removeProduct: (orderId: string, itemId: string) =>
    http.delete(`/serviceOrders/${orderId}/products/${itemId}`),

  addService: (orderId: string, data: { service_id: string; price_applied: number; notes?: string }) =>
    http.post(`/serviceOrders/${orderId}/services`, data).then((r) => r.data),

  removeService: (orderId: string, itemId: string) =>
    http.delete(`/serviceOrders/${orderId}/services/${itemId}`),
};
