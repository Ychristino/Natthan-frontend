import http from './http';
import type { Service, CreateServiceRequest, UpdateServiceRequest, ServiceListParams } from '@/types/service';
import type { PaginatedResponse } from '@/types';

export const servicesApi = {
  list: (params: ServiceListParams, signal?: AbortSignal) =>
    http.get<PaginatedResponse<Service>>('/services', { params, signal }).then((r) => r.data),

  getById: (id: string) =>
    http.get<Service>(`/services/${id}`).then((r) => r.data),

  create: (data: CreateServiceRequest) =>
    http.post<Service>('/services', data).then((r) => r.data),

  update: (id: string, data: UpdateServiceRequest) =>
    http.patch<Service>(`/services/${id}`, data).then((r) => r.data),

  delete: (id: string) =>
    http.delete(`/services/${id}`),
};
