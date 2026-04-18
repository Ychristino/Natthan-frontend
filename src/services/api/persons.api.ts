import http from './http';
import type { Person, PersonListResponse, LookupResponse } from '@/types/person';

export const personsApi = {
  list: (params?: { name?: string; type?: string; active?: string; page?: number; limit?: number }) =>
    http.get<PersonListResponse>('/persons', { params }).then((r) => r.data),

  getById: (id: string) =>
    http.get<Person>(`/persons/${id}`).then((r) => r.data),

  lookup: (document: string) =>
    http.get<LookupResponse>('/persons/lookup', { params: { document } }).then((r) => r.data),

  create: (data: unknown) =>
    http.post<Person>('/persons', data).then((r) => r.data),

  update: (id: string, data: unknown) =>
    http.patch<Person>(`/persons/${id}`, data).then((r) => r.data),

  deactivate: (id: string) =>
    http.delete(`/persons/${id}`),

  reactivate: (id: string) =>
    http.patch(`/persons/${id}/activate`),
};
