import http from './http';
import type { StockListResponse, MovementListResponse, CreateMovementRequest } from '@/types/stock';

export const stockApi = {
  list: (params?: { name?: string; page?: number; limit?: number }) =>
    http.get<StockListResponse>('/stock', { params }).then((r) => r.data),

  listMovements: (params?: { product_id?: string; type?: string; page?: number; limit?: number }) =>
    http.get<MovementListResponse>('/stock/movements', { params }).then((r) => r.data),

  createMovement: (data: CreateMovementRequest) =>
    http.post('/stock/movements', data),
};
