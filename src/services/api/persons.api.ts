import http from './http';
import type { Person, PersonListResponse, LookupResponse, CreatePersonRequest, UpdatePersonRequest } from '@/types/person';

export const personsApi = {
  list: (params?: { name?: string; page?: number; limit?: number }, signal?: AbortSignal) =>
    http.get<PersonListResponse>('/persons', { params, signal }).then((r) => r.data),

  getById: (id: string) =>
    http.get<Person>(`/persons/${id}`).then((r) => r.data),

  lookup: (document: string) =>
    http.get<LookupResponse>('/persons/lookup', { params: { document } }).then((r) => r.data),

  create: (data: CreatePersonRequest) =>
    http.post<Person>('/persons', data).then((r) => r.data),

  update: (id: string, data: UpdatePersonRequest) =>
    http.patch<Person>(`/persons/${id}`, data).then((r) => r.data),

  deletePerson: (id: string) =>
    http.delete(`/persons/${id}`),
};
