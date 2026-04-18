import http from './http';
import type { Country, State, City } from '@/types/person';

export const localizationApi = {
  countries: (name = '') =>
    http.get<{ data: Country[] }>('/countries', { params: { name, page: 1, limit: 100 } }).then((r) => r.data.data),

  states: (countryId: string) =>
    http.get<{ data: State[] }>('/states', { params: { country_id: countryId, page: 1, limit: 100 } }).then((r) => r.data.data),

  cities: (stateId: string) =>
    http.get<{ data: City[] }>('/cities', { params: { state_id: stateId, page: 1, limit: 100 } }).then((r) => r.data.data),
};
