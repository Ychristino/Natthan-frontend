export type PersonType = 'individual' | 'company';
export type DocumentType = 'cpf' | 'cnpj' | 'rg' | 'cnh' | 'passport' | 'state_registration';

export const DOC_LABELS: Record<string, string> = {
  cpf: 'CPF', cnpj: 'CNPJ', rg: 'RG', cnh: 'CNH',
  passport: 'Passaporte', state_registration: 'Inscrição Estadual',
};

export interface AddressResponse {
  id: string;
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  zip_code: string;
  city: {
    id: string;
    name: string;
    state: {
      id: string;
      name: string;
      code: string;
      country: { id: string; name: string; code: string };
    };
  };
}

export interface DocumentResponse {
  id: string;
  type: DocumentType;
  value: string;
}

export interface IndividualResponse {
  birth_date?: string;
  nationality?: string;
}

export interface Person {
  id: string;
  type: PersonType;
  full_name: string;
  preferred_name?: string;
  active: boolean;
  address?: AddressResponse;
  documents?: DocumentResponse[];
  individual?: IndividualResponse;
  created_at: string;
  updated_at: string;
}

export interface PersonListResponse {
  data: Person[];
  total: number;
  page: number;
  limit: number;
}

export interface LookupResponse {
  found: boolean;
  person_id?: string;
  full_name?: string;
  type?: PersonType;
}

export interface Country {
  id: string;
  name: string;
  code: string;
}

export interface State {
  id: string;
  name: string;
  code: string;
  country_id: string;
}

export interface City {
  id: string;
  name: string;
  state_id: string;
}
